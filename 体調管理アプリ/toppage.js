// サイドバーを開くボタンを取得
const menuBtn = document.getElementById("menu-btn");

// サイドバーを取得
const sidebar = document.getElementById("sidebar");

// ボタンをクリックしたとき
menuBtn.addEventListener("click", function () {

    // サイドバーの表示・非表示を切り替える
    sidebar.classList.toggle("open");

});