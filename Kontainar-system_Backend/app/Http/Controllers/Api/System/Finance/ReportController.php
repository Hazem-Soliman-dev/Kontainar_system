<?php

namespace App\Http\Controllers\Api\System\Finance;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\JournalEntry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    /**
     * Get Trial Balance (Mizan Al-Muraja'a)
     */
    public function trialBalance(Request $request)
    {
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');

        // Query to get total debit/credit per account
        $query = Account::with('type')
            ->select('accounts.id', 'accounts.code', 'accounts.name', 'accounts.account_type_id')
            ->withSum(['entries as total_debit' => function ($q) use ($startDate, $endDate) {
                if ($startDate) $q->where('created_at', '>=', $startDate);
                if ($endDate) $q->where('created_at', '<=', $endDate);
            }], 'debit')
            ->withSum(['entries as total_credit' => function ($q) use ($startDate, $endDate) {
                if ($startDate) $q->where('created_at', '>=', $startDate);
                if ($endDate) $q->where('created_at', '<=', $endDate);
            }], 'credit');

        $accounts = $query->get();

        $report = $accounts->map(function ($account) {
            $debit = $account->total_debit ?? 0;
            $credit = $account->total_credit ?? 0;

            // Calculate Net Balance based on normal balance (Asset/Exp = Debit, others = Credit)
            // Or just return raw difference for Trial Balance
            $balance = $debit - $credit;

            return [
                'id' => $account->id,
                'code' => $account->code,
                'name' => $account->name,
                'type' => $account->type->name ?? 'N/A',
                'debit' => $debit,
                'credit' => $credit,
                'balance' => $balance
            ];
        })->filter(function ($item) {
            // Filter out accounts with zero movement if requested, or keep all
            return abs($item['debit']) > 0 || abs($item['credit']) > 0;
        });

        // Calculate Totals
        $totals = [
            'total_debit' => $report->sum('debit'),
            'total_credit' => $report->sum('credit'),
            'total_balance' => $report->sum('balance')
        ];

        return response()->json([
            'success' => true,
            'data' => $report->values(),
            'totals' => $totals
        ]);
    }

    /**
     * Get Balance Sheet (Al-Mizaniya Al-Umumiya)
     * Assets = Liabilities + Equity
     */
    public function balanceSheet(Request $request)
    {
        $date = $request->input('date', now());

        // Helper to get balance for a specific type slug
        $getBalance = function ($typeSlug) use ($date) {
            return DB::table('accounts')
                ->join('account_types', 'accounts.account_type_id', '=', 'account_types.id')
                ->join('journal_entries', 'accounts.id', '=', 'journal_entries.account_id')
                ->where('account_types.slug', $typeSlug)
                ->where('journal_entries.created_at', '<=', $date)
                ->select(DB::raw('SUM(journal_entries.debit) as debit'), DB::raw('SUM(journal_entries.credit) as credit'))
                ->first();
        };

        // Assets (Debit - Credit)
        $assetStats = $getBalance('asset');
        $totalAssets = ($assetStats->debit ?? 0) - ($assetStats->credit ?? 0);

        // Liabilities (Credit - Debit)
        $liabilityStats = $getBalance('liability');
        $totalLiabilities = ($liabilityStats->credit ?? 0) - ($liabilityStats->debit ?? 0);

        // Equity (Credit - Debit)
        $equityStats = $getBalance('equity');
        $totalEquity = ($equityStats->credit ?? 0) - ($equityStats->debit ?? 0);

        // Net Income (Revenue - Expenses) for Retained Earnings approximation
        // Revenue (Credit - Debit)
        $revenueStats = $getBalance('revenue'); // or 'income' depending on seed
        $totalRevenue = ($revenueStats->credit ?? 0) - ($revenueStats->debit ?? 0);

        // Expense (Debit - Credit)
        $expenseStats = $getBalance('expense');
        $totalExpense = ($expenseStats->debit ?? 0) - ($expenseStats->credit ?? 0);

        $netIncome = $totalRevenue - $totalExpense;

        return response()->json([
            'success' => true,
            'date' => $date,
            'data' => [
                'assets' => $totalAssets,
                'liabilities' => $totalLiabilities,
                'equity' => $totalEquity,
                'net_income' => $netIncome, // Should be added to equity in final presentation
                'total_liabilities_equity' => $totalLiabilities + $totalEquity + $netIncome
            ]
        ]);
    }
}
