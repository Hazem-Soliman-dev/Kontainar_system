<?php

namespace App\Http\Controllers\Api\System\Finance;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\AccountType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class AccountController extends Controller
{
    /**
     * Get list of accounts (flat).
     */
    public function index(Request $request)
    {
        $query = Account::with(['type', 'parent']);

        if ($request->has('type')) {
            $query->whereHas('type', function ($q) use ($request) {
                $q->where('slug', $request->type);
            });
        }

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%");
            });
        }

        $perPage = $request->input('per_page', 50);
        return response()->json([
            'success' => true,
            'data' => $query->paginate($perPage)
        ]);
    }

    /**
     * Get accounts tree structure.
     */
    public function tree()
    {
        // Cache for 30 seconds as requested
        $tree = Cache::remember('accounts_tree', 30, function () {
            $accounts = Account::with(['type'])->orderBy('code')->get();
            return $this->buildTree($accounts);
        });

        return response()->json([
            'success' => true,
            'data' => $tree
            // 'timestamp' => now() // Optional: debug cache
        ]);
    }

    private function buildTree($accounts, $parentId = null)
    {
        $branch = [];
        foreach ($accounts as $account) {
            if ($account->parent_id == $parentId) {
                $children = $this->buildTree($accounts, $account->id);
                $account->setAttribute('children', $children);
                // Calculate recursive balance if needed (optional, assuming balance is updated on transaction)
                $account->setAttribute('total_balance', $account->balance + collect($children)->sum('total_balance'));
                $branch[] = $account;
            }
        }
        return $branch;
    }

    /**
     * Store a new account.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'code' => 'required|string|unique:accounts,code',
            'name' => 'required|string|max:255',
            'account_type_id' => 'required|exists:account_types,id',
            'parent_id' => 'nullable|exists:accounts,id',
            'status' => 'in:active,inactive',
            'balance' => 'numeric' // Opening balance
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $account = Account::create($request->all());

        // Invalidate tree cache
        Cache::forget('accounts_tree');

        return response()->json([
            'success' => true,
            'message' => 'تم إنشاء الحساب بنجاح',
            'data' => $account
        ], 201);
    }

    /**
     * Show account details.
     */
    public function show($id)
    {
        $account = Account::with(['type', 'parent', 'children'])->findOrFail($id);
        return response()->json(['success' => true, 'data' => $account]);
    }

    /**
     * Update account.
     */
    public function update(Request $request, $id)
    {
        $account = Account::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'code' => 'sometimes|string|unique:accounts,code,' . $id,
            'name' => 'sometimes|string|max:255',
            'account_type_id' => 'sometimes|exists:account_types,id',
            'parent_id' => 'nullable|exists:accounts,id',
            'status' => 'in:active,inactive'
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        // Prevent circular dependency
        if ($request->has('parent_id') && $request->parent_id == $id) {
            return response()->json(['success' => false, 'message' => 'لا يمكن للحساب أن يكون أبًا لنفسه'], 400);
        }

        $account->update($request->all());

        Cache::forget('accounts_tree');

        return response()->json([
            'success' => true,
            'message' => 'تم تحديث الحساب بنجاح',
            'data' => $account
        ]);
    }

    /**
     * Delete account.
     */
    public function destroy($id)
    {
        $account = Account::findOrFail($id);

        if ($account->is_system) {
            return response()->json(['success' => false, 'message' => 'لا يمكن حذف حساب نظام'], 403);
        }

        if ($account->children()->count() > 0) {
            return response()->json(['success' => false, 'message' => 'لا يمكن حذف حساب لديه حسابات فرعية'], 400);
        }

        if ($account->entries()->count() > 0) {
            return response()->json(['success' => false, 'message' => 'لا يمكن حذف حساب لديه قيود مرتبطة'], 400);
        }

        $account->delete();
        Cache::forget('accounts_tree');

        return response()->json([
            'success' => true,
            'message' => 'تم حذف الحساب بنجاح'
        ]);
    }

    /**
     * Import Accounts from CSV
     */
    public function import(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'file' => 'required|file|mimes:csv,txt|max:2048'
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        try {
            DB::beginTransaction();

            $file = $request->file('file');
            $data = array_map('str_getcsv', file($file->getRealPath()));
            $header = array_shift($data); // Remove header row

            // Expected Header: code,name,type_id,parent_code,balance

            $createdCount = 0;
            $errors = [];

            foreach ($data as $index => $row) {
                if (count($row) < 3) continue;

                $code = trim($row[0]);
                $name = trim($row[1]);
                $typeId = intval(trim($row[2]));
                $parentCode = isset($row[3]) && $row[3] !== '' ? trim($row[3]) : null;
                $openingBalance = isset($row[4]) ? floatval($row[4]) : 0;

                // Check duplicates
                if (Account::where('code', $code)->exists()) {
                    $errors[] = "Row " . ($index + 2) . ": Account code $code already exists.";
                    continue;
                }

                $parentId = null;
                if ($parentCode) {
                    $parent = Account::where('code', $parentCode)->first();
                    if (!$parent) {
                        $errors[] = "Row " . ($index + 2) . ": Parent account code $parentCode not found.";
                        continue;
                    }
                    $parentId = $parent->id;
                }

                Account::create([
                    'code' => $code,
                    'name' => $name,
                    'account_type_id' => $typeId,
                    'parent_id' => $parentId,
                    'balance' => $openingBalance,
                    'status' => 'active'
                ]);

                $createdCount++;
            }

            DB::commit();
            Cache::forget('accounts_tree');

            return response()->json([
                'success' => true,
                'message' => "تم استيراد $createdCount حساب بنجاح.",
                'errors' => $errors
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'فشل الاستيراد: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get account types.
     */
    public function types()
    {
        $types = AccountType::all();
        return response()->json(['success' => true, 'data' => $types]);
    }
}
