// Dữ liệu game: 10 bộ ảnh/keyword từ danh sách bạn cung cấp (đã kèm các Antonym phù hợp)
// VUI LÒNG THAY THẾ URL ANH CỦA BẠN TRƯỚC KHI CHƠI
const GAME_DATA = [
    { id: 1, keyword: "COLLEAGUE", image: "image/COLLEAGUE.jpg", antonym: "EMPLOYEE" },
    { id: 2, keyword: "EMPLOYEE", image: "image/EMPLOYEE.jpg", antonym: "EMPLOYER" },
    { id: 3, keyword: "EMPLOYER", image: "image/EMPLOYER.jpg", antonym: "RIVAL" },
    { id: 4, keyword: "JOB", image: "image/JOB.jpg", antonym: "SUBORDINATE" },
    { id: 5, keyword: "MANAGER", image: "image/MANAGER.jpg", antonym: "DEBT" },
    { id: 6, keyword: "OCCUPATION", image: "image/OCCUPATION.jpg", antonym: "LOSS" },
    { id: 7, keyword: "Overtime", image: "image/Overtime.jpg", antonym: "EXPENSE" },
    { id: 8, keyword: "RECRUIT", image: "image/RECRUIT.jpg", antonym: "FIRE" },
    { id: 9, keyword: "SALARY", image: "image/SALARY.jpg", antonym: "FAIL" },
    { id: 10, keyword: "skill", image: "image/skill.jpg", antonym: "RETIREMENT" },
    { id: 11, keyword: "task", image: "image/task.jpg", antonym: "RETIREMENT" },
    { id: 12, keyword: "WAGE", image: "image/WAGE.jpg", antonym: "RETIREMENT" },
];

// Khởi tạo trạng thái game
let teams = [
    { id: 1, score: 0, turns: 0 },
    { id: 2, score: 0, turns: 0 },
    { id: 3, score: 0, turns: 0 },
    { id: 4, score: 0, turns: 0 }
];

let currentTeamIndex = 0; // Đội hiện tại (0, 1, 2, 3)
let selectedImage = null;
let diceResult = 0;
let hintCount = 0;
let keywordToGuess = "";
let currentHintDisplay = "";
let timer = null;
const MAX_HINTS = 2;

// --- DOM Elements ---
const imageGrid = document.getElementById('image-grid');
const rollDiceBtn = document.getElementById('roll-dice-btn');
const diceResultDiv = document.getElementById('dice-result');
const currentTeamDisplay = document.getElementById('current-team-display');
const questionArea = document.getElementById('question-area');
const gameTypeDisplay = document.getElementById('game-type');
const imageDisplay = document.getElementById('image-display');
const keywordHintDisplay = document.getElementById('keyword-hint');
const timerDisplay = document.getElementById('timer-display');
const openHintBtn = document.getElementById('open-hint-btn');
const feedbackDiv = document.getElementById('feedback');
const nextTurnBtn = document.getElementById('next-turn-btn');

// Nút chấm điểm mới
const scoringControls = document.getElementById('scoring-controls');
const correctBtn = document.getElementById('correct-answer-btn');
const incorrectBtn = document.getElementById('incorrect-answer-btn');
const sentenceScoringDiv = document.getElementById('sentence-scoring');
const teacherScoreInput = document.getElementById('teacher-score-input');
const submitTeacherScoreBtn = document.getElementById('submit-teacher-score-btn');


// --- Khởi tạo game ---
function initGame() {
    renderImageButtons();
    updateScoreBoard();
    updateCurrentTeamDisplay();
    
    // Ẩn khu vực câu hỏi và các nút điều khiển ban đầu
    questionArea.style.display = 'none'; 
    nextTurnBtn.style.display = 'none';
    rollDiceBtn.style.display = 'none';
    scoringControls.style.display = 'none';

    feedbackDiv.textContent = "Bắt đầu Game! Mời Đội 1 chọn ảnh.";
}

// 1. Render 10 nút ảnh (Hiển thị ảnh)
function renderImageButtons() {
    imageGrid.innerHTML = '';
    GAME_DATA.forEach(data => {
        const button = document.createElement('button');
        button.className = 'image-button';
        button.id = `img-btn-${data.id}`;
        button.dataset.id = data.id;
        
        // Chèn thẻ <img> và nhãn "Ảnh X"
        button.innerHTML = `
            <img src="${data.image}" alt="Ảnh ${data.id}" onerror="this.src='https://via.placeholder.com/150?text=Loi+Anh'">
            <span class="label">Ảnh ${data.id}</span>
        `;

        button.addEventListener('click', () => selectImage(data.id));
        imageGrid.appendChild(button);
    });
}

// 2. Cập nhật Bảng Điểm
function updateScoreBoard() {
    teams.forEach(team => {
        document.getElementById(`score-${team.id}`).textContent = team.score;
        document.getElementById(`turn-${team.id}`).textContent = team.turns;
    });
}

// 3. Cập nhật Đội hiện tại
function updateCurrentTeamDisplay() {
    const currentTeam = teams[currentTeamIndex];
    currentTeamDisplay.textContent = `Đến lượt: Đội ${currentTeam.id} (Lượt ${currentTeam.turns + 1})`;
}

// 4. Logic chọn Ảnh
function selectImage(id) {
    if (selectedImage) return;

    selectedImage = GAME_DATA.find(data => data.id === id);
    
    document.querySelectorAll('.image-button').forEach(btn => btn.disabled = true);
    document.getElementById(`img-btn-${id}`).classList.add('selected');

    rollDiceBtn.disabled = false;
    rollDiceBtn.style.display = 'block';
    feedbackDiv.textContent = `Đội ${teams[currentTeamIndex].id} đã chọn Ảnh ${id}. Hãy Lắc Xúc Xắc!`;
}

// 5. Logic Lắc Xúc Xắc
rollDiceBtn.addEventListener('click', () => {
    diceResult = Math.floor(Math.random() * 6) + 1;
    diceResultDiv.textContent = `Kết quả Xúc Xắc: ${diceResult}`;
    rollDiceBtn.disabled = true;
    rollDiceBtn.style.display = 'none';

    setupQuestion(diceResult);
});

// 6. Thiết lập Câu hỏi dựa trên Xúc Xắc
function setupQuestion(dice) {
    questionArea.style.display = 'block';
    feedbackDiv.textContent = "";
    hintCount = 0;

    scoringControls.style.display = 'flex';
    sentenceScoringDiv.style.display = 'none';
    openHintBtn.style.display = 'inline-block';
    openHintBtn.disabled = false;
    
    correctBtn.style.display = 'inline-block';
    incorrectBtn.style.display = 'inline-block';
    correctBtn.disabled = false;
    incorrectBtn.disabled = false;

    // Hiển thị ảnh lớn
    imageDisplay.innerHTML = `<img src="${selectedImage.image}" alt="Ảnh câu hỏi" class="question-image">`;
    
    // Thiết lập keyword cần đoán
    if (dice === 1 || dice === 2) {
        gameTypeDisplay.textContent = `Tìm KEYWORD (Tiếng Anh) từ ẢNH (${dice} điểm)`;
        keywordToGuess = selectedImage.keyword;
        currentHintDisplay = generateHint(keywordToGuess, 0);
    } else if (dice === 3 || dice === 4) {
        gameTypeDisplay.textContent = `Tìm TỪ TRÁI NGHĨA (Antonym) (${dice} điểm)`;
        keywordToGuess = selectedImage.antonym; 
        currentHintDisplay = generateHint(keywordToGuess, 0);
    } else if (dice === 5 || dice === 6) {
        gameTypeDisplay.textContent = `ĐẶT CÂU với KEYWORD: "${selectedImage.keyword}" (Giáo viên cho điểm 5-10)`;
        keywordToGuess = selectedImage.keyword;
        currentHintDisplay = "KEYWORD ĐÃ ĐƯỢC CÔNG KHAI ĐỂ ĐẶT CÂU"; 
        
        // Ẩn nút gợi ý và nút trả lời mặc định, hiện nút chấm điểm Đặt Câu
        openHintBtn.style.display = 'none';
        correctBtn.style.display = 'none';
        incorrectBtn.style.display = 'none';
        sentenceScoringDiv.style.display = 'block';
        teacherScoreInput.value = '';
    }
    
    keywordHintDisplay.textContent = currentHintDisplay;

    // Bắt đầu đếm ngược
    startTimer();
}

// 7. Logic Đếm Ngược (Timer)
function startTimer() {
    let timeRemaining = 10;
    timerDisplay.textContent = `Thời gian: ${timeRemaining}s`;
    
    if (timer) clearInterval(timer);

    timer = setInterval(() => {
        timeRemaining--;
        timerDisplay.textContent = `Thời gian: ${timeRemaining}s`;

        if (timeRemaining <= 0) {
            clearInterval(timer);
            handleTimeout();
        }
    }, 1000);
}

// 8. Xử lý hết giờ
function handleTimeout() {
    timerDisplay.textContent = "HẾT GIỜ!";
    
    correctBtn.disabled = true;
    incorrectBtn.disabled = true;

    if (diceResult !== 5 && diceResult !== 6) {
        if (hintCount < MAX_HINTS) {
            feedbackDiv.textContent = "Đã hết 10s. Bạn có thể mở gợi ý (-1 Điểm) hoặc Giáo viên chấm điểm (Đúng/Sai).";
            openHintBtn.disabled = false;
        } else {
             feedbackDiv.textContent = "Đã hết lượt mở gợi ý (Max 2). Mời Giáo viên chấm điểm (Đúng/Sai) hoặc Chuyển Lượt.";
             openHintBtn.disabled = true;
        }
    } else { 
        feedbackDiv.textContent = "Hết giờ cho phần Đặt Câu. Mời Giáo viên chấm điểm hoặc Chuyển Lượt.";
    }
    
    if (diceResult !== 5 && diceResult !== 6) {
        correctBtn.disabled = false;
        incorrectBtn.disabled = false;
    }
    nextTurnBtn.style.display = 'block';
}

// Hàm tạo gợi ý
function generateHint(word, hintsUsed) {
    const letters = word.split('');
    const length = letters.length;
    let hint = Array(length).fill('_');
    const nonSpaceIndices = [];
    
    letters.forEach((l, i) => {
        if (l !== ' ') nonSpaceIndices.push(i);
        else hint[i] = ' ';
    });

    if (nonSpaceIndices.length > 0) {
        // Luôn mở chữ cái đầu và cuối
        hint[nonSpaceIndices[0]] = letters[nonSpaceIndices[0]];
        if (nonSpaceIndices.length > 1) {
            hint[nonSpaceIndices[nonSpaceIndices.length - 1]] = letters[nonSpaceIndices[nonSpaceIndices.length - 1]];
        }
    }

    // Mở thêm các chữ cái ngẫu nhiên dựa trên hintsUsed
    const indicesToReveal = [];
    while(indicesToReveal.length < hintsUsed) {
        let randIndex = nonSpaceIndices[Math.floor(Math.random() * nonSpaceIndices.length)];
        if (hint[randIndex] === '_') {
            indicesToReveal.push(randIndex);
            hint[randIndex] = letters[randIndex];
        }
    }

    return hint.join(' ');
}

// Hàm chỉ xử lý tính điểm và dọn dẹp trạng thái
function scoreAndCleanup(points) {
    clearInterval(timer);
    
    teams[currentTeamIndex].score = Math.max(0, teams[currentTeamIndex].score + points); 
    updateScoreBoard();
    
    scoringControls.style.display = 'none';
    
    // Đánh dấu ảnh đã chơi
    const imageButton = document.getElementById(`img-btn-${selectedImage.id}`);
    imageButton.disabled = true;
    imageButton.querySelector('.label').textContent = "ĐÃ XONG";
    imageButton.classList.remove('selected');
}

// Hàm tiết lộ đáp án sau khi chấm điểm
function revealAnswer(isCorrect, answer, baseMessage) {
    let message = baseMessage;

    if (diceResult !== 5 && diceResult !== 6) {
        // Tiết lộ đáp án cho chế độ Keyword/Antonym
        const guessType = (diceResult === 1 || diceResult === 2) ? 'Keyword' : 'Antonym';
        message += `<br>Từ cần đoán (${guessType}): <strong>${answer}</strong>`;
    }

    feedbackDiv.innerHTML = message;
    nextTurnBtn.style.display = 'block';
}


// 9. Logic Mở Gợi Ý
openHintBtn.addEventListener('click', () => {
    if (hintCount >= MAX_HINTS) return;
    
    hintCount++;
    teams[currentTeamIndex].score = Math.max(0, teams[currentTeamIndex].score - 1); // Trừ 1 điểm
    updateScoreBoard();

    currentHintDisplay = generateHint(keywordToGuess, hintCount);
    keywordHintDisplay.textContent = currentHintDisplay;
    
    feedbackDiv.textContent = `Đã mở chữ cái thứ ${hintCount}. Đội bị trừ 1 điểm.`;

    if (hintCount >= MAX_HINTS) {
        openHintBtn.disabled = true;
        feedbackDiv.textContent += " Đã hết lượt mở gợi ý.";
    }

    correctBtn.disabled = false;
    incorrectBtn.disabled = false;
    nextTurnBtn.style.display = 'block';
});

// 10a. Trả lời ĐÚNG (1-2, 3-4) - CỘNG ĐIỂM BẰNG XÚC XẮC TRỪ SỐ LẦN GỢI Ý
correctBtn.addEventListener('click', () => {
    if (diceResult === 5 || diceResult === 6) {
        alert("Lỗi: Đang ở chế độ Đặt Câu. Vui lòng sử dụng nút 'Xác nhận Điểm'.");
        return;
    }
    
    // PHẦN LOGIC SỬA ĐỔI: TÍNH ĐIỂM THƯỞNG
    // Điểm thưởng = (Giá trị Xúc Xắc) - (Số lần mở gợi ý)
    const penalty = hintCount; // Số điểm bị trừ bằng số lần mở gợi ý (1 lần -> -1, 2 lần -> -2)
    const basePoints = diceResult;
    
    // Đảm bảo điểm thưởng không bị âm (Điểm thưởng tối thiểu là 0)
    const points = Math.max(0, basePoints - penalty); 
    
    scoreAndCleanup(points);
    
    let message = `CHÍNH XÁC! Đội ${teams[currentTeamIndex].id} được cộng ${points} điểm (bằng ${basePoints} điểm gốc - ${penalty} điểm phạt vì gợi ý).`;
    
    revealAnswer(true, keywordToGuess, message);
});

// 10b. Trả lời SAI (1-2, 3-4)
incorrectBtn.addEventListener('click', () => {
    if (diceResult === 5 || diceResult === 6) {
        alert("Lỗi: Đang ở chế độ Đặt Câu. Vui lòng sử dụng nút 'Xác nhận Điểm'.");
        return;
    }

    const points = 0; // Trả lời sai không cộng/trừ thêm điểm
    scoreAndCleanup(points);
    const message = `SAI. Đội ${teams[currentTeamIndex].id} không được cộng điểm.`;
    
    revealAnswer(false, keywordToGuess, message);
});

// 10c. Đặt câu: Xác nhận Điểm của Giáo viên (5-6)
submitTeacherScoreBtn.addEventListener('click', () => {
    const score = parseInt(teacherScoreInput.value);
    
    if (isNaN(score) || score < 5 || score > 10) {
        alert("Vui lòng nhập điểm hợp lệ từ 5 đến 10.");
        return;
    }
    
    scoreAndCleanup(score);
    const message = `ĐẶT CÂU: Giáo viên xác nhận Đội ${teams[currentTeamIndex].id} được cộng ${score} điểm!`;
    
    revealAnswer(true, keywordToGuess, message);
});


// 11. Logic Chuyển Lượt
nextTurnBtn.addEventListener('click', () => {
    // Reset trạng thái
    selectedImage = null;
    diceResult = 0;
    
    teams[currentTeamIndex].turns++; 
    currentTeamIndex = (currentTeamIndex + 1) % teams.length;
    
    // Reset giao diện
    updateCurrentTeamDisplay();
    questionArea.style.display = 'none';
    diceResultDiv.textContent = "";
    feedbackDiv.textContent = `Mời Đội ${teams[currentTeamIndex].id} chọn ảnh.`;
    nextTurnBtn.style.display = 'none';
    scoringControls.style.display = 'none';

    
    let remainingImages = 0;
    document.querySelectorAll('.image-button').forEach(btn => {
        if (!btn.querySelector('.label').textContent.includes('ĐÃ XONG')) {
            btn.disabled = false;
            remainingImages++;
        }
    });

    // Kiểm tra kết thúc Game
    if (remainingImages === 0) {
        let winner = teams.reduce((prev, current) => (prev.score > current.score) ? prev : current);
        feedbackDiv.textContent = `🎉🎉 GAME KẾT THÚC! Đội chiến thắng là Đội ${winner.id} với ${winner.score} điểm! 🎉🎉`;
    }
});


// Khởi chạy game khi DOM đã load
document.addEventListener('DOMContentLoaded', initGame);
// Thêm đoạn code này vào cuối file game.js

// Lấy tham chiếu đến thẻ audio
const bgm = document.getElementById('game-bgm');

// Thử phát nhạc khi người dùng tương tác (ví dụ: khi nhấn nút)
document.addEventListener('click', () => {
    if (bgm && bgm.paused) {
        bgm.volume = 0.3; // Đặt âm lượng nhỏ (0.3/1.0)
        bgm.play().catch(error => {
            console.log("Audio autoplay was prevented:", error);
        });
    }
}, { once: true }); // Chỉ chạy sự kiện này một lần