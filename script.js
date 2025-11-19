// ==============================
// 기본 설정
// ==============================
const board = document.getElementById("board");
const levelSel = document.getElementById("level");

let solution = [];
let puzzle = [];

// 난이도별 박스당 제거 범위
const difficultyRanges = {
  veryeasy: [1, 2],
  easy: [2, 3],
  normal: [3, 4],
  hard: [4, 5],
  veryhard: [5, 6],
};

// ==============================
// 헬퍼
// ==============================
function shuffle(arr) { return arr.sort(() => Math.random() - 0.5); }

// ==============================
// 1) 스도쿠 정답 생성
// ==============================
function generateFull() {
  const grid = Array.from({ length: 9 }, () => Array(9).fill(0));

  function valid(r, c, n) {
    for (let i = 0; i < 9; i++)
      if (grid[r][i] === n || grid[i][c] === n) return false;

    const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        if (grid[br + i][bc + j] === n) return false;

    return true;
  }

  function fill(r, c) {
    if (r === 9) return true;
    const nr = c === 8 ? r + 1 : r;
    const nc = c === 8 ? 0 : c + 1;

    for (const n of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
      if (valid(r, c, n)) {
        grid[r][c] = n;
        if (fill(nr, nc)) return true;
      }
    }
    grid[r][c] = 0;
    return false;
  }

  fill(0, 0);
  return grid;
}

// ==============================
// 2) 유일 해답 검사
// ==============================
function countSolutions(grid) {
  let count = 0;

  function solve() {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] === 0) {
          for (let n = 1; n <= 9; n++) {
            if (isValid(grid, r, c, n)) {
              grid[r][c] = n;
              solve();
              grid[r][c] = 0;

              if (count > 1) return;
            }
          }
          return;
        }
      }
    }
    count++;
  }

  solve();
  return count;
}

function isValid(grid, r, c, n) {
  for (let i = 0; i < 9; i++)
    if (grid[r][i] === n || grid[i][c] === n) return false;

  const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      if (grid[br + i][bc + j] === n) return false;

  return true;
}

// ==============================
// 3) 난이도별 박스 제거 + 유일해답 보장
// ==============================
function makePuzzleUnique(sol, difficulty) {
  const puzzle = sol.map(r => [...r]);
  const [minR, maxR] = difficultyRanges[difficulty];

  // 9박스 각각 처리
  for (let br = 0; br < 3; br++) {
    for (let bc = 0; bc < 3; bc++) {

      const removeCount = Math.floor(Math.random() * (maxR - minR + 1)) + minR;
      let removed = 0;

      const cells = [];
      for (let r = br * 3; r < br * 3 + 3; r++)
        for (let c = bc * 3; c < bc * 3 + 3; c++)
          cells.push([r, c]);

      shuffle(cells);

      for (const [r, c] of cells) {
        if (removed >= removeCount) break;

        const backup = puzzle[r][c];
        puzzle[r][c] = 0;

        const copy = puzzle.map(row => [...row]);

        // 유일해답 유지 확인
        if (countSolutions(copy) === 1) {
          removed++;
        } else {
          puzzle[r][c] = backup; // 복구
        }
      }
    }
  }

  return puzzle;
}

// ==============================
// 4) 렌더링
// ==============================
function render() {
  board.innerHTML = "";

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = document.createElement("input");
      cell.className = "cell";
      cell.maxLength = 1;
      cell.dataset.r = r;
      cell.dataset.c = c;

      if (puzzle[r][c] !== 0) {
        cell.value = puzzle[r][c];
        cell.readOnly = true;
        cell.style.color = "black";
        cell.style.background = "#eaffff";
      } else {
        cell.addEventListener("input", validateLive);
      }

      board.appendChild(cell);
    }
  }
}

// ==============================
// 5) 실시간 정오 표시
// ==============================
function validateLive(e) {
  const cell = e.target;
  const r = Number(cell.dataset.r);
  const c = Number(cell.dataset.c);
  const v = Number(cell.value);

  if (!v || v < 1 || v > 9) {
    cell.style.color = "var(--text)";
    return;
  }

  cell.style.color = (v === solution[r][c]) ? "var(--green)" : "red";
}

// ==============================
// 6) 정답 공개
// ==============================
function revealOne() {
  const empties = [...document.querySelectorAll(".cell")]
    .filter(c => !c.readOnly && !c.value);

  if (empties.length === 0) return;

  const pick = empties[Math.floor(Math.random() * empties.length)];
  const r = Number(pick.dataset.r), c = Number(pick.dataset.c);

  pick.value = solution[r][c];
  pick.style.color = "var(--green)";
}

function revealAll() {
  [...document.querySelectorAll(".cell")].forEach(cell => {
    const r = Number(cell.dataset.r), c = Number(cell.dataset.c);
    cell.value = solution[r][c];
    cell.style.color = cell.readOnly ? "black" : "var(--green)";
  });
}

// ==============================
// 7) 버튼 이벤트
// ==============================
document.getElementById("newPuzzle").onclick = () => {
  const diff = levelSel.value;
  solution = generateFull();
  puzzle = makePuzzleUnique(solution, diff);
  render();
};
document.getElementById("revealOne").onclick = revealOne;
document.getElementById("revealAll").onclick = revealAll;

// 초기 퍼즐
solution = generateFull();
puzzle = makePuzzleUnique(solution, "veryeasy");
render();

