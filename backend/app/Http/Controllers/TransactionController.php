<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Models\TransactionItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    public function index()
    {
        $transactions = Transaction::with('items.product')->get();
        return response()->json($transactions);
    }

    public function store(Request $request)
    {
        $request->validate([
            'total' => 'required|numeric',
            'metode' => 'required|string',
            'bayar' => 'required|numeric',
            'kembalian' => 'required|numeric',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        DB::beginTransaction();
        try {
            // Simpan transaksi
            $transaction = Transaction::create([
                'total' => $request->total,
                'metode' => $request->metode,
                'bayar' => $request->bayar,
                'kembalian' => $request->kembalian,
            ]);

            // Simpan item transaksi
            foreach ($request->items as $item) {
                TransactionItem::create([
                    'transaction_id' => $transaction->id,
                    'product_id' => $item['product_id'],
                    'quantity' => $item['quantity'],
                    'price' => $item['price'],
                ]);
            }

            DB::commit();
            return response()->json([
                'message' => 'Transaction created successfully',
                'data' => $transaction->load('items.product'),
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to create transaction',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function show($id)
    {
        $transaction = Transaction::with('items.product')->findOrFail($id);
        return response()->json($transaction);
    }

    public function destroy($id)
    {
        $transaction = Transaction::findOrFail($id);
        $transaction->items()->delete();
        $transaction->delete();

        return response()->json(['message' => 'Transaction deleted']);
    }
}
