//ページのHTMLが全部読み込まれたら中の処理を実行する
document.addEventListener('DOMContentLoaded',()=>{
//今の日時から「年」と「月」を取得(現在表示するカレンダーを基準にする)
const today = new Date();
let currentYear = today.getFullYear();
let currentMonth = today.getMonth(); //0=1月
const esc= s=> String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");


    //カレンダーを作る関数
    function generateCalendar(year,month){
        const calendarElement = document.getElementById("calendar");//例:2025
        calendarElement.innerHTML= "";//カレンダー初期化

        const title = document.getElementById("calendar-title");
        // 年月を表示する場所を取得する

        title.textContent = `${year}年${month + 1}月`;
        // 「2026年7月」のように表示する

        const firstDay = new Date(year, month, 1);//月初
        const lastDay = new Date(year, month + 1, 0);//月末

        //テーブルのヘッダー(曜日)を含むHTMLの開始部分
        let html = `<table class= "calendar-table">
                        <tr class="calendar-header">
                            <th>日</th><th>月</th><th>火</th><th>水</th>
                            <th>木</th><th>金</th><th>土</th>
                        </tr>
                    <tr>`;

        //月の初日まで空セルを追加(例　月初が水曜なら日/月/火のセルを空にする)
        for (let i = 0; i < firstDay.getDay(); i++) {
            html += "<td></td>";
        }

        // 1日から月末までループしてセルを埋める
        for (let day = 1; day <= lastDay.getDate(); day++) {
            const datestr = `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
            
            //日付セルを作る。data-date 属性に日付文字列を入れておくと後で取り出しやすい    
            html += `<td class="day-cell" data-date="${datestr}">${day}</td>`;

            //土曜日(getDay()==6)なら行を終えて次の行にうつる
            if (new Date(year,month,day).getDay()===6) {
                html+= "</tr><tr>";
            }
        }

        //月末の後ろに空セルを入れて、表をきれいに閉じる
        const lastWeekday = lastDay.getDay();
        if(lastWeekday !== 6){
            //例えば月末が木曜(4)なら、金、土の分だけ空セルを追加する
            for(let i = lastWeekday +1; i<=6; i++){
                html +="<td></td>";
            }
        }
        //テーブルを閉じる
        html +="</tr></table>";
        //カレンダー領域にセットする(画面に表示される)
        calendarElement.innerHTML = html;

        //日付をクリックできるようにする(クリックしたらshowRecordを呼ぶ)
        document.querySelectorAll(".day-cell").forEach(cell=>{
        cell.addEventListener("click", () => showRecord(cell.dataset.date));});
    }

    //選択された日付の記録を表示する関数
    function showRecord(date) {
        const savedData = localStorage.getItem("healthcareData");
        const result = document.getElementById("result");

        //保存データがない場合
        if(!savedData){
            result.innerText = "データがありません";
            return;
        }
    //JSON文字列をJSのオブジェクトに変換(parse)    
    let data;
    try{
        data=JSON.parse(savedData);
    } catch(e) {
        //もしlocalStorageの中身が壊れていたらここに来る(安全のためにエラー処理)
        console.error("localStorageのJSONパースに失敗しました:",e);
        result.innerText="データの読み込みに失敗しました";
        return
    }
    //ここで想定する保存フォーマットは:
    //{"2025-12-09: {mental: "まあまあ",  comment: ～した""}, 
    // "2025-12-10: {...}
    //}

    function editRecord(date){
        const data=JSON.parse(
            localStorage.getItem("healthcareData")
        );
        const entry=data[date];
        result.innerHTML =
            `
            <div class="form-group">
                <label>📅 日付:</label> 
                <p class="edit-date">${date}</p>
            </div>

            <div class="form-group">
                <label>今日の気分</label>
                <select id="editMental" required>
                    <option value="">選択してください</option>
                    <option value="とても良い">とても良い</option>
                    <option value="良い">良い</option>
                    <option value="普通">普通</option>
                    <option value="少しつらい">少しつらい</option>
                    <option value="つらい">つらい</option>
                </select>
            </div>

            <div class="form-group">
                <label>今日の出来事や吐き出したいことを書いてね</label>
                <textarea id="editComment">${esc(entry.comment)}</textarea>
            </div>
            <button id="saveBtn"class="btn">
                保存
            </button>
            `;
            document.getElementById("editMental").value=entry.mental;
    }

    const entry=data[date];

    if(entry){
        //表示する内容をセット(HTMLを使うので簡易エスケープするのが望ましい)        
        result.innerHTML =
            `📅 日付: ${esc(date)}<br>
             😌 気分: ${esc(entry.mental)}<br>
             📝 今日の出来事やコメント: ${esc(entry.comment)}<br><br>
            <div class="button-group">           
                <button id="editBtn"class="edit-btn">編集する</button>
                <button id="deleteBtn"class="delete-btn">削除する</button>
            </div>`;

            document.getElementById("editBtn")//editBtnのボタン要素を取得

            .addEventListener("click", function(){//クリックイベント、編集ボタンを押したときに処理
                //alert("編集ボタンが押されました");
                editRecord(date);

                document.getElementById("saveBtn").addEventListener("click", function () {
                // 編集画面で入力した値を取得する
                const mental = document.getElementById("editMental").value;
                const comment = document.getElementById("editComment").value;

                // 保存されているデータを取得する
                const savedData = localStorage.getItem("healthcareData");

                // データを入れる箱を用意する
                let data = {};

                // 保存済みのデータがあればJavaScriptで使える形に変換する
                if (savedData) {
                    data = JSON.parse(savedData);
                }

                // 編集した内容でその日付のデータを上書きする
                data[date] = {
                    mental: mental,
                    comment: comment
                };

                // localStorageへ保存する
                localStorage.setItem(
                    "healthcareData",
                    JSON.stringify(data)
                );

                // 保存完了メッセージを表示する
                alert("記録を保存しました!");

                // 保存後に記録表示画面へ戻す
                showRecord(date);
            });

                }
            );

            document.getElementById("deleteBtn")//deleteBtnのボタン要素を取得
            .addEventListener("click", function () {//削除ボタンを押したとき
            
            if (confirm("この記録を削除しますか？")) {
                delete data[date];

                localStorage.setItem(
                    "healthcareData",
                    JSON.stringify(data)
                );

                generateCalendar(currentYear, currentMonth);
                showRecord(date);
            }
    });
    } else {
        //その日の記録がなかったらメッセージ
        result.innerText = "その日の記録はありません";
    }
}

// 前月ボタン
document.getElementById("prev-month").addEventListener("click", function () {
    currentMonth--;
        if(currentMonth<0){
            currentMonth=11;
            currentYear--;
        }
    generateCalendar(currentYear, currentMonth);
});

//翌月ボタン
document.getElementById("next-month").addEventListener("click", function () {
    currentMonth++;
        if(currentMonth>11){
            currentMonth=0;
            currentYear++;
        }
    generateCalendar(currentYear, currentMonth);
});


//ページ読み込み時にカレンダーを生成
generateCalendar(currentYear, currentMonth);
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