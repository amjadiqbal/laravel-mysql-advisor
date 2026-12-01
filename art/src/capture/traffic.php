<?php

use Illuminate\Support\Facades\DB;

// App-like traffic: each user's posts (a full scan without the index), and an N+1 that loads the author per post.
for ($u = 1; $u <= 120; $u++) {
    DB::table('posts')->where('user_id', $u)->get();
}
$posts = DB::table('posts')->limit(3000)->get();
foreach ($posts as $post) {
    DB::table('users')->where('id', $post->user_id)->first();
}
echo "traffic\n";
