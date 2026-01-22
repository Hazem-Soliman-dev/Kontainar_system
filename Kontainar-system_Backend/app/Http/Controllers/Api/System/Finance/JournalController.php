<?php

namespace App\Http\Controllers\Api\System\Finance;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Journal;
use App\Models\JournalEntry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Cache;

class JournalController extends Controller
{
    /**
     * Create a new journal entry.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'date' => 'required|date',
            'description' => 'nullable|string',
            'entries' => 'required|array|min:2',
            'entries.*.account_id' => 'required|exists:accounts,id',
            'entries.*.debit' => 'required|numeric|min:0',
            'entries.*.credit' => 'required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $entries = collect($request->entries);

        // Validate Total Balance (Debit == Credit)
        $totalDebit = $entries->sum('debit');
        $totalCredit = $entries->sum('credit');

        if (abs($totalDebit - $totalCredit) > 0.01) { // Floating point tolerance
            return response()->json([
                'success' => false,
                'message' => 'القيد غير متوازن. مجموع المدين يجب أن يساوي مجموع الدائن.',
                'diff' => $totalDebit - $totalCredit
            ], 422);
        }

        try {
            DB::beginTransaction();

            // Create Journal Header
            $journal = Journal::create([
                'date' => $request->date,
                'description' => $request->description,
                'reference' => 'JRN-' . time(), // Simple auto-gen
                'total_amount' => $totalDebit,
                'status' => 'posted',
                'created_by' => auth()->id() ?? 1 // Fallback for testing
            ]);

            // Create Entries & Update Account Balances
            foreach ($entries as $entryData) {
                // Create Entry
                JournalEntry::create([
                    'journal_id' => $journal->id,
                    'account_id' => $entryData['account_id'],
                    'debit' => $entryData['debit'],
                    'credit' => $entryData['credit'],
                    'description' => $entryData['description'] ?? null
                ]);

                // Update Account Balance
                $account = Account::with('type')->lockForUpdate()->find($entryData['account_id']);

                $debit = $entryData['debit'];
                $credit = $entryData['credit'];
                $change = 0;

                // Determine sign based on account type
                $type = $account->type ? $account->type->slug : 'asset'; // Default to asset logic if missing

                if (in_array($type, ['asset', 'expense'])) {
                    $change = $debit - $credit;
                } else {
                    $change = $credit - $debit;
                }

                $account->balance += $change;
                $account->save();
            }

            DB::commit();

            // Invalidate Caches
            Cache::forget('accounts_tree');

            return response()->json([
                'success' => true,
                'message' => 'تم إضافة القيد بنجاح',
                'data' => $journal->load('entries')
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء حفظ القيد: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get Ledger (Transactions) for a specific account.
     */
    public function getLedger(Request $request, $accountId)
    {
        $account = Account::findOrFail($accountId);

        $entries = JournalEntry::where('account_id', $accountId)
            ->with(['journal'])
            ->orderBy('created_at', 'desc')
            ->paginate($request->input('per_page', 50));

        return response()->json([
            'success' => true,
            'account' => $account,
            'data' => $entries
        ]);
    }
}
