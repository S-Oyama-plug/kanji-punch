// 記録の受け取り口（Google Apps Script のウェブアプリ）のURLを "" の中に貼りつけます。
// 空のままなら、記録は端末だけに残り、友達とのバトルは使えません。
window.KP_API = "https://script.google.com/macros/s/AKfycbwt-m3z-zshkX2MbKAd_UvAIYC6u10_5X_oZNCADmv7v0nnLmR2ylaXok8pynUcRyHW/exec";

// 学級の学年のはじめの値（1〜6、c1、c2）。先生用の画面で決めた学年が読みこめたときは、そちらを使います。
window.KP_GRADE = "5";

// ゲームのアナリティクス（遊ばれた日時・回数・内容）の受け取り口のURL。game-analytics リポジトリの gas/Code.gs を使います。空のままなら送りません。
window.STATS_API = "https://script.google.com/macros/s/AKfycbzTm3Qz2Rmq1CKkOWjUxk4EsWxUGatxOc5jJ9ZgWbSmL6kAjVzyFDY5ywJpuLIMMOlbaw/exec";
