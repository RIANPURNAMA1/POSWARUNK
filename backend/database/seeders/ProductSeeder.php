<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            ['category_id' => 1, 'name' => 'Nasi Goreng', 'price' => 15000],
            ['category_id' => 1, 'name' => 'Mie Goreng', 'price' => 12000],
            ['category_id' => 1, 'name' => 'Sate Ayam', 'price' => 20000],
            ['category_id' => 1, 'name' => 'Bakso', 'price' => 15000],
            ['category_id' => 1, 'name' => 'Pempek', 'price' => 18000],
            ['category_id' => 1, 'name' => 'Rendang', 'price' => 25000],
            ['category_id' => 2, 'name' => 'Kue Lapis', 'price' => 8000],
            ['category_id' => 2, 'name' => 'Onde-onde', 'price' => 5000],
            ['category_id' => 2, 'name' => 'Klepon', 'price' => 6000],
            ['category_id' => 2, 'name' => 'Dadar Gulung', 'price' => 7000],
            ['category_id' => 2, 'name' => 'Pisang Goreng', 'price' => 7000],
            ['category_id' => 2, 'name' => 'Risol', 'price' => 6000],
            ['category_id' => 3, 'name' => 'Es Teh Manis', 'price' => 5000],
            ['category_id' => 3, 'name' => 'Es Jeruk', 'price' => 6000],
            ['category_id' => 3, 'name' => 'Es Campur', 'price' => 10000],
            ['category_id' => 3, 'name' => 'Teh Botol', 'price' => 7000],
            ['category_id' => 3, 'name' => 'Kopi Tubruk', 'price' => 10000],
            ['category_id' => 3, 'name' => 'Susu Jahe', 'price' => 12000],
        ];

        $products = array_map(function($p) {
            return [
                'category_id' => $p['category_id'],
                'code' => strtoupper(Str::random(8)),
                'name' => $p['name'],
                'description' => 'Produk makanan/jajanan Indonesia: '.$p['name'],
                'price' => $p['price'],
                'stock' => rand(10, 50),
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }, $products);

        // Gandakan supaya minimal 100 produk
        while(count($products) < 100){
            $current = $products;
            foreach($current as $p){
                if(count($products) >= 100) break;
                $new = $p;
                $new['code'] = strtoupper(Str::random(8));
                $new['stock'] = rand(10, 50);
                $new['created_at'] = now();
                $new['updated_at'] = now();
                $products[] = $new;
            }
        }

        DB::table('products')->insert($products);
    }
}
