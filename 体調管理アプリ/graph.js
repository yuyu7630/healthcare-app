// 今日の日付を取得
const today = new Date();

// 現在表示する年を取得
let currentYear = today.getFullYear();

// 現在表示する月を取得
// JavaScriptでは1月を0、12月を11として扱う
let currentMonth = today.getMonth();


// 気分をグラフで使う数字に変換するための対応表
//
// 「とても良い」 → 5
// 「良い」       → 4
// 「普通」       → 3
// 「少しつらい」 → 2
// 「つらい」     → 1
const mentalScore = {
    "とても良い": 5,
    "良い": 4,
    "普通": 3,
    "少しつらい": 2,
    "つらい": 1
};


// グラフの縦軸に表示する気分の名前
//
// 数字を使って管理することで、
// グラフでは「1～5」の数値として扱えるようにする
const mentalLabels = {
    5: "とても良い",
    4: "良い",
    3: "普通",
    2: "少しつらい",
    1: "つらい"
};


// 現在表示しているグラフを入れておく変数
//
// 最初はグラフが存在しないのでnullにする
let mentalChart = null;
let moodBreakdownChart = null;


// 現在表示している月の記録を取得する関数
function getMonthEntries(data) {

    // 現在表示している年月を「2026-08」のような形にする
    const monthPrefix =
        `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`;

    // 保存されているデータから、現在の月の記録だけを取り出す
    return Object.keys(data)

        // 現在表示している月の日付だけに絞り込む
        // 例：「2026-08-01」「2026-08-15」など
        .filter(date => date.startsWith(`${monthPrefix}-`))

        // 日付順に並べる
        .sort()

        // グラフで使いやすい形に変換する
        .map(date => ({
            date: date,

            // 「良い」などの文字を1～5の数字に変換
            score: mentalScore[data[date]?.mental]
        }))

        // 気分が正しく設定されている記録だけを残す
        .filter(entry => Number.isFinite(entry.score));
}


// 月間サマリーを表示する関数
function updateSummary(entries) {

    // 記録されている気分の数字だけを取り出す
    const scores = entries.map(entry => entry.score);

    // 平均気分を計算する
    //
    // 記録がない場合はnullにする
    const average = scores.length
        ? scores.reduce((total, score) => total + score, 0) / scores.length
        : null;


    // 記録日数を表示
    document.getElementById("recorded-days").textContent =
        `${entries.length}日`;


    // 平均気分を表示
    //
    // 例：
    // 4.2
    // 3.5
    document.getElementById("average-score").textContent =
        average === null ? "--" : average.toFixed(1);


    // 平均気分に対応する言葉を表示
    //
    // 例えば平均が4.2なら四捨五入して4になり、
    // 「良い」と表示される
    document.getElementById("average-label").textContent =
        average === null
            ? "記録なし"
            : mentalLabels[Math.round(average)] || "気分を確認";


    // 「良い」以上の日数を数える
    //
    // 4 = 良い
    // 5 = とても良い
    const goodDays = scores.filter(score => score >= 4).length;

    document.getElementById("good-days").textContent =
        `${goodDays}日`;


    // 「少しつらい」以下の日数を数える
    //
    // 1 = つらい
    // 2 = 少しつらい
    const attentionDays = scores.filter(score => score <= 2).length;

    document.getElementById("attention-days").textContent =
        `${attentionDays}日`;
}


// グラフを表示する関数
function showGraph() {

    // 「2026年8月」のように年月を表示する
    const title = document.getElementById("calendar-title");

    title.textContent =
        `${currentYear}年${currentMonth + 1}月`;


    // localStorageから健康記録を取得する
    //
    // localStorageには文字列として保存されているため、
    // JSON.parse()を使ってJavaScriptで使える形に戻す
    //
    // データがない場合は空のオブジェクト{}を使う
    const data =
        JSON.parse(localStorage.getItem("healthcareData")) || {};


    // 現在表示している月の記録を取得する
    const entries = getMonthEntries(data);


    // グラフの横軸に表示する日付を作る
    //
    // 例：
    // 「2026-08-01」→「01日」
    // 「2026-08-15」→「15日」
    const labels = entries.map(entry =>
        entry.date.slice(-2).replace(/^0/, "") + "日"
    );


    // グラフの縦軸に表示する気分の数字を取得
    const scores = entries.map(entry => entry.score);


    // 月間サマリーを更新
    updateSummary(entries);


    // すでにグラフが表示されている場合は削除する
    //
    // 前月・翌月へ移動したときに、
    // 古いグラフが残らないようにする
    if (mentalChart) {
        mentalChart.destroy();
    }

    if (moodBreakdownChart) {
        moodBreakdownChart.destroy();
    }


    // HTMLにあるcanvasを取得
    const ctx = document.getElementById("mentalChart");


    // 日ごとの気分を表示する折れ線グラフを作成
    mentalChart = new Chart(ctx, {

        // グラフの種類
        // line = 折れ線グラフ
        type: "line",


        // グラフに表示するデータ
        data: {

            // 横軸
            labels: labels,

            datasets: [{

                // グラフの名前
                label: "気分",

                // 縦軸に表示するデータ
                data: scores,

                // 線を少しなめらかにする
                tension: 0.3,

                // データの点の大きさ
                pointRadius: 5
            }]
        },


        // グラフ全体の設定
        options: {

            // 縦軸・横軸の設定
            scales: {

                // 縦軸の設定
                y: {

                    // 気分は1～5なので、1～5の範囲にする
                    min: 1,
                    max: 5,

                    // 1ずつ表示する
                    ticks: {

                        stepSize: 1,

                        // 数字を気分の言葉に変換する
                        callback: function(value) {
                            return mentalLabels[value];
                        }
                    }
                },

                // 横軸の設定
                x: {

                    // 横軸の名前
                    title: {
                        display: true,
                        text: "日付"
                    }
                }
            },


            // グラフの追加設定
            plugins: {

                // 「気分」という凡例を表示しない
                legend: {
                    display: false
                },

                // グラフの点にマウスを合わせたときの表示
                tooltip: {

                    callbacks: {

                        // 数字ではなく気分の名前を表示する
                        label: context =>
                            ` ${mentalLabels[context.parsed.y]}`
                    }
                }
            }
        }
    });


    // 気分の内訳を数える
    //
    // 1～5それぞれが何日あったのかを調べる
    const breakdown = [1, 2, 3, 4, 5].map(score =>
        scores.filter(value => value === score).length
    );


    // 気分の内訳を表示するドーナツグラフを作成
    moodBreakdownChart = new Chart(
        document.getElementById("moodBreakdownChart"),
        {

            // グラフの種類
            // doughnut = ドーナツグラフ
            type: "doughnut",

            data: {

                // グラフに表示する気分の名前
                labels: [1, 2, 3, 4, 5].map(
                    score => mentalLabels[score]
                ),

                datasets: [{

                    // 気分ごとの日数
                    data: breakdown,

                    // 気分ごとの色
                    backgroundColor: [
                        "#e98b8b",
                        "#f2b36d",
                        "#ead477",
                        "#8ac7a3",
                        "#5da8d1"
                    ],

                    // グラフの境界線の太さ
                    borderWidth: 2,

                    // 境界線の色
                    borderColor: "#ffffff"
                }]
            },

            options: {

                // 画面サイズに合わせて大きさを変更する
                responsive: true,

                // CSSで指定した高さを使用する
                maintainAspectRatio: false,

                plugins: {

                    // 凡例を下に表示する
                    legend: {
                        position: "bottom"
                    }
                }
            }
        }
    );
}


// 前の月ボタン
document.getElementById("prev-month").addEventListener("click", function() {

    // 1か月戻す
    currentMonth--;

    // 1月より前になった場合
    if (currentMonth < 0) {

        // 12月にする
        currentMonth = 11;

        // 年を1つ戻す
        currentYear--;
    }

    // グラフを更新
    showGraph();
});


// 翌月ボタン
document.getElementById("next-month").addEventListener("click", function() {

    // 1か月進める
    currentMonth++;

    // 12月より後になった場合
    if (currentMonth > 11) {

        // 1月にする
        currentMonth = 0;

        // 年を1つ進める
        currentYear++;
    }

    // グラフを更新
    showGraph();
});


// ページを開いたときに最初のグラフを表示
showGraph();

// サイドバーを開くボタンを取得
const menuBtn = document.getElementById("menu-btn");

// サイドバーを取得
const sidebar = document.getElementById("sidebar");

// ボタンをクリックしたとき
menuBtn.addEventListener("click", function () {

    // サイドバーの表示・非表示を切り替える
    sidebar.classList.toggle("open");

});