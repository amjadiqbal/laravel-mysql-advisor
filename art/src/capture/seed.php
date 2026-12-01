<?php

use Illuminate\Support\Facades\DB;

// Demo data with real problems: unindexed posts.user_id, a redundant comments index, a table without a primary key.
mt_srand(7);
$now = now()->toDateTimeString();
$users = [];
for ($i = 1; $i <= 500; $i++) {
    $users[] = ['name' => "User $i", 'email' => "user$i@shop.test", 'password' => 'x', 'created_at' => $now, 'updated_at' => $now];
}
DB::table('users')->insert($users);
for ($c = 0; $c < 40; $c++) {
    $rows = [];
    for ($i = 0; $i < 1000; $i++) {
        $rows[] = ['user_id' => mt_rand(1, 500), 'title' => 'Post '.mt_rand(), 'body' => str_repeat('lorem ipsum ', 20), 'created_at' => $now, 'updated_at' => $now];
    }
    DB::table('posts')->insert($rows);
}
for ($c = 0; $c < 20; $c++) {
    $rows = [];
    for ($i = 0; $i < 1000; $i++) {
        $rows[] = ['post_id' => mt_rand(1, 40000), 'body' => 'Nice post', 'created_at' => $now, 'updated_at' => $now];
    }
    DB::table('comments')->insert($rows);
}
DB::table('legacy_imports')->insert(array_map(fn ($i) => ['sku' => "SKU-$i", 'qty' => $i], range(1, 100)));
echo "seeded\n";
