const today = new Date();
let currentYear = today.getFullYear();
let currentMonth = today.getMonth(); //0=1月
const esc= s=> String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function showMonthRecord() {
    let count=0;
    let text="";
    const title = document.getElementById("calendar-title");
    title.textContent = `${currentYear}年${currentMonth+ 1}月`;

    // このあと一覧表示の処理
    const data = JSON.parse(localStorage.getItem("healthcareData")) || {};
    const result = document.getElementById("result");

    const keys = Object.keys(data).sort();

    result.innerHTML = "";

    const currentListMonth = String(currentMonth + 1).padStart(2, "0");

    for (let i = 0; i < keys.length; i++) {
        const date = keys[i];
        const entry = data[date];

        if (date.startsWith(currentYear + "-" + currentListMonth)) {
            count++;
            
            result.innerHTML += `
            <div class="record-card">
                <p>📅 日付: ${esc(date)}</p>
                <p>😌 気分: ${esc(entry.mental)}</p>
                <p>📝 今日の出来事やコメント:</p> 
                <p>${esc(entry.comment)}</p>
            </div>
            `;

            text+=`📅 日付: ${esc(date)}\n`;
            text+=`😌 気分: ${esc(entry.mental)}\n`;
            text+=`📝 今日の出来事やコメント:\n`;
            text+=`${entry.comment}\n\n`;
        }
    }

    if(count===0){
    result.innerHTML=`
    <p class="no-record">この月の記録はありません。</p>
    `;
    }

    return text; 
}

// 前月ボタン
document.getElementById("prev-month").addEventListener("click", function () {
    currentMonth--;
        if(currentMonth<0){
            currentMonth=11;
            currentYear--;
        }
    showMonthRecord();
});

//翌月ボタン
document.getElementById("next-month").addEventListener("click", function () {
    currentMonth++;
        if(currentMonth>11){
            currentMonth=0;
            currentYear++;
        }
    showMonthRecord();
});

//共有ボタン
document.getElementById("share").addEventListener("click", async function () {
    const text=showMonthRecord();
    if(navigator.share){
        try{
            await navigator.share({
                title:`${currentYear}年${currentMonth+1}月の健康記録`,
                text: text
            });

        }catch(err){
            console.log("共有をキャンセルしました");
        }
    }else{
        try{
        await navigator.clipboard.writeText(text);
        alert("共有に対応してないためコピーしました。");
        
        } catch (err){
        alert("コピーに失敗しました");
        }
    }
});

showMonthRecord();

// サイドバーを開くボタンを取得
const menuBtn = document.getElementById("menu-btn");

// サイドバーを取得
const sidebar = document.getElementById("sidebar");

// ボタンをクリックしたとき
menuBtn.addEventListener("click", function () {

    // サイドバーの表示・非表示を切り替える
    sidebar.classList.toggle("open");

});