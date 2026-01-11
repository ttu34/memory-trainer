// グローバル変数
let currentQuestionType = ''; // 'words' または 'numbers'
let currentQuestion = '';
let timerInterval = null;
let timeLeft = 10; // 秒単位
let score = 0;
let streak = 0;
let stats = {
  wordsCorrect: 0,
  wordsTotal: 0,
  numbersCorrect: 0,
  numbersTotal: 0,
  totalPlayed: 0
};

// 日本語の単語リスト
const japaneseWords = [
  'りんご', 'みかん', 'バナナ', 'ぶどう', 'いちご', 'メロン', 'パイナップル',
  'もも', 'キウイ', 'さくらんぼ', 'すいか', 'レモン', 'マンゴー', 'ブルーベリー',
  'くるま', 'でんしゃ', 'ひこうき', 'ふね', 'バス', 'じてんしゃ', 'タクシー',
  'ねこ', 'いぬ', 'うさぎ', 'パンダ', 'ぞう', 'きりん', 'らいおん', 'とら',
  'えんぴつ', 'ノート', 'ほん', 'かさ', 'かばん', 'めがね', 'とけい', 'くつ',
  'てれび', 'パソコン', 'でんわ', 'れいぞうこ', 'せんたくき', 'エアコン'
];

// DOM読み込み後の処理
$(document).ready(function() {
  // イベントリスナーの設定
  $('#start-btn').on('click', startTest);
  $('#submit-btn').on('click', checkAnswer);
  $('#next-btn').on('click', startTest);
  $('#home-btn').on('click', goToHome);

  // ローカルストレージからデータを読み込む
  loadFromLocalStorage();

  // 初期スコアのセット
  updateScoreDisplay();

  // ホーム画面の統計を更新
  updateHomeStats();

  // 初期状態ではスコア内訳を非表示
  $('#score-breakdown').hide();
});

// ローカルストレージからデータを読み込む
function loadFromLocalStorage() {
  // スコアを読み込む
  const savedScore = localStorage.getItem('memoryTrainer_score');
  if (savedScore !== null) {
    score = parseInt(savedScore);
  }

  // 連続成功回数を読み込む
  const savedStreak = localStorage.getItem('memoryTrainer_streak');
  if (savedStreak !== null) {
    streak = parseInt(savedStreak);
  }

  // 統計データを読み込む
  const savedStats = localStorage.getItem('memoryTrainer_stats');
  if (savedStats !== null) {
    stats = JSON.parse(savedStats);
  }
}

// ローカルストレージにデータを保存
function saveToLocalStorage() {
  // スコアを保存
  localStorage.setItem('memoryTrainer_score', score);

  // 連続成功回数を保存
  localStorage.setItem('memoryTrainer_streak', streak);

  // 統計データを保存
  localStorage.setItem('memoryTrainer_stats', JSON.stringify(stats));
}

// ホーム画面の統計表示を更新
function updateHomeStats() {
  // ホーム画面に統計情報の要素がなければ追加
  if ($('#home-stats').length === 0) {
    const statsHtml = `
      <div id="home-stats" class="stats-container">
        <h3>統計情報</h3>
        <div class="stats-grid">
          <p>総プレイ回数: <span id="total-played">${stats.totalPlayed}</span></p>
          <p>単語問題正解率: <span id="words-accuracy">${calculateAccuracy(stats.wordsCorrect, stats.wordsTotal)}%</span></p>
          <p>数字問題正解率: <span id="numbers-accuracy">${calculateAccuracy(stats.numbersCorrect, stats.numbersTotal)}%</span></p>
          <p>現在のスコア: <span id="current-score">${score}</span></p>
          <p>連続成功回数: <span id="current-streak">${streak}</span></p>
        </div>
      </div>
    `;
    $('#home-screen .description').after(statsHtml);
  } else {
    // 既存の統計情報を更新
    $('#total-played').text(stats.totalPlayed);
    $('#words-accuracy').text(calculateAccuracy(stats.wordsCorrect, stats.wordsTotal) + '%');
    $('#numbers-accuracy').text(calculateAccuracy(stats.numbersCorrect, stats.numbersTotal) + '%');
    $('#current-score').text(score);
    $('#current-streak').text(streak);
  }

  // グラフの更新
  updateGraph();
}

// グラフの更新
function updateGraph() {
  const wordsAccuracy = calculateAccuracy(stats.wordsCorrect, stats.wordsTotal);
  const numbersAccuracy = calculateAccuracy(stats.numbersCorrect, stats.numbersTotal);

  // グラフバーの高さを設定
  $('#words-bar').css('height', wordsAccuracy + '%').text(wordsAccuracy + '%');
  $('#numbers-bar').css('height', numbersAccuracy + '%').text(numbersAccuracy + '%');

  // 0%の場合は最小限の高さを与える
  if (wordsAccuracy === 0) {
    $('#words-bar').css('height', '1%');
  }

  if (numbersAccuracy === 0) {
    $('#numbers-bar').css('height', '1%');
  }
}

// 正解率を計算する関数
function calculateAccuracy(correct, total) {
  if (total === 0) return 0;
  return Math.round((correct / total) * 100);
}

// テスト開始処理
function startTest() {
  // 画面切替: ホーム -> 問題表示
  showScreen('question-screen');

  // ランダムに問題タイプを選択（単語または数字）
  const questionTypes = ['words', 'numbers'];
  currentQuestionType = questionTypes[Math.floor(Math.random() * questionTypes.length)];

  // 問題タイプに応じた問題生成
  if (currentQuestionType === 'words') {
    generateWordQuestion();
  } else {
    generateNumberQuestion();
  }

  // 統計情報を更新
  stats.totalPlayed++;

  if (currentQuestionType === 'words') {
    stats.wordsTotal++;
  } else {
    stats.numbersTotal++;
  }

  // ローカルストレージに保存
  saveToLocalStorage();

  // タイマー開始
  startTimer();
}

// 単語問題の生成
function generateWordQuestion() {
  // 5〜10個の単語をランダムに選択
  const wordCount = Math.floor(Math.random() * 6) + 5; // 5〜10の範囲
  let selectedWords = [];

  // ランダムに単語を選ぶ
  for (let i = 0; i < wordCount; i++) {
    const randomIndex = Math.floor(Math.random() * japaneseWords.length);
    selectedWords.push(japaneseWords[randomIndex]);
  }

  // 問題文字列を作成
  currentQuestion = selectedWords.join(' / ');

  // 問題を表示
  $('#question-content').html(currentQuestion);
  $('#question-content').addClass('word-question');
  $('#question-content').removeClass('number-question');
  $('#question-type').text('単語記憶');
}

// 数字問題の生成
function generateNumberQuestion() {
  // 4〜9桁のランダムな数字を生成
  const digitCount = Math.floor(Math.random() * 6) + 4; // 4〜9の範囲
  let numbers = '';

  for (let i = 0; i < digitCount; i++) {
    numbers += Math.floor(Math.random() * 10); // 0〜9の範囲
  }

  currentQuestion = numbers;

  // 問題を表示
  $('#question-content').text(currentQuestion);
  $('#question-content').removeClass('word-question');
  $('#question-content').addClass('number-question');
  $('#question-type').text('数字記憶');
}

// タイマー開始
function startTimer() {
  timeLeft = 10; // 10秒にリセット
  updateTimerDisplay();

  // 一定間隔でタイマーを更新
  timerInterval = setInterval(function() {
    timeLeft--;
    updateTimerDisplay();

    // タイマーが0になったら入力画面へ
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      // 問題を非表示にして入力画面を表示
      $('#question-content').empty();
      showScreen('answer-screen');

      // 問題タイプに応じた指示文を表示
      if (currentQuestionType === 'words') {
        $('#answer-instruction').text('表示された単語をスラッシュ(/)で区切って入力してください');
      } else {
        $('#answer-instruction').text('表示された数字を順番通りに入力してください');
      }
    }
  }, 1000); // 1秒ごとに更新
}

// タイマー表示の更新
function updateTimerDisplay() {
  $('#time-left').text(timeLeft);
}

// 回答チェック
function checkAnswer() {
  clearInterval(timerInterval); // タイマーを停止

  // ユーザーの回答を取得して空白を削除
  const userAnswer = $('#user-answer').val().trim();

  // 回答と問題を比較
  let isCorrect = false;

  if (currentQuestionType === 'words') {
    // 単語問題の場合、スラッシュの有無や前後の空白を無視して比較
    const cleanedUserAnswer = userAnswer.replace(/\s*\/\s*/g, '/').replace(/^\s+|\s+$/g, '');
    const cleanedQuestion = currentQuestion.replace(/\s*\/\s*/g, '/');

    isCorrect = cleanedUserAnswer === cleanedQuestion;
  } else {
    // 数字問題の場合、単純に数字が一致するか確認
    isCorrect = userAnswer === currentQuestion;
  }

  // 正解の場合はスコアを加算
  if (isCorrect) {
    const baseScore = 10; // 基本点
    let bonusScore = 0; // ボーナス点

    streak++; // 連続正解をカウント

    // 連続正解ボーナス
    if (streak > 1) {
      bonusScore = streak; // 連続正解ボーナス（連続成功回数分の点数）
    }

    // スコアを加算
    score += baseScore + bonusScore;

    // 統計情報を更新
    if (currentQuestionType === 'words') {
      stats.wordsCorrect++;
    } else {
      stats.numbersCorrect++;
    }

    // スコア内訳を表示
    $('#base-score').text(baseScore);
    $('#bonus-score').text(bonusScore);
    $('#score-breakdown').show();

    // 正解アニメーション
    playResultAnimation(true);
  } else {
    streak = 0; // 連続正解カウントをリセット
    // 不正解の場合は内訳を非表示
    $('#score-breakdown').hide();

    // 不正解アニメーション
    playResultAnimation(false);
  }

  // スコア表示を更新
  updateScoreDisplay();

  // ローカルストレージに保存
  saveToLocalStorage();

  // 結果を表示
  showScreen('result-screen');
  $('#correct-status').text(isCorrect ? '正解！' : '不正解...');

  // 入力フォームをリセット
  $('#user-answer').val('');
}

// 結果アニメーションの表示
function playResultAnimation(isCorrect) {
  // アニメーション要素をリセット
  $('#result-animation').removeClass('correct-animation incorrect-animation').empty();

  if (isCorrect) {
    // 正解アニメーション
    const emoji = '🎉';
    $('#result-animation').html(`<div class="correct-animation" style="font-size: 2rem;">${emoji}</div>`);
  } else {
    // 不正解アニメーション
    const emoji = '❌';
    $('#result-animation').html(`<div class="incorrect-animation" style="font-size: 2rem;">${emoji}</div>`);
  }
}

// スコア表示更新
function updateScoreDisplay() {
  $('#score-value').text(score);
  $('#streak-count').text(streak);
}

// ホームに戻る
function goToHome() {
  showScreen('home-screen');
  updateHomeStats();
}

// 画面切り替え
function showScreen(screenId) {
  // 全ての画面を非アクティブにする
  $('.screen').removeClass('active');

  // 指定された画面をアクティブにする
  $('#' + screenId).addClass('active');
}
