document.querySelector(".form-health") 
//.form-healthクラスのフォームを取得

.addEventListener("submit",function(e) { 
    //送信ボタンがクリックされた時の処理を登録
    //eは「イベントの情報」
    //submitされたよという情報が入ってる

    e.preventDefault(); 
    //本来の送信動作(ページのリロード)を防ぐ

        const date= document.getElementById("date").value;
        //日付(id="date"の入力欄から、入力された値を取り出す)

        const mental= document.getElementById("mental").value; 
        //気分(id="mental"の入力欄から、入力された値を取り出す)

        const comment= document.getElementById("comment").value; 
        //コメント(id="comment"の入力欄から、入力された値を取り出す)

        const savedData =localStorage.getItem("healthcareData");
        //ブラウザに保存されたデータを取得する
        //まだ何も保存されていなければnullが返る

        let data ={};
        //データを入れる箱を用意

        if(savedData){
        //すでに保存データがある場合だけ実行

            data=JSON.parse(savedData);
            //文字列(JSON)->JavaScriptで使える形に戻す
        }

        data[date]={
        //日付を「名前」にして、その日のデータを保存する
        //例:data["2025-12-18"]={mental:"...",comment:"..."}
            mental: mental,
            comment: comment
        };

    localStorage.setItem(
        "healthcareData",
        JSON.stringify(data)
    ); 
    //JavaScriptのデータはそのまま保存できない
    //Json.stringfy()JSオブジェクト→JSON文字列へ変換

    alert("記録を保存しました!");
});

// サイドバーを開くボタンを取得
const menuBtn = document.getElementById("menu-btn");

// サイドバーを取得
const sidebar = document.getElementById("sidebar");

// ボタンをクリックしたとき
menuBtn.addEventListener("click", function () {

    // サイドバーの表示・非表示を切り替える
    sidebar.classList.toggle("open");

});