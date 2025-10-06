// Получаем canvas и контекст
const canvas = document.getElementById('tetris');
const ctx = canvas.getContext('2d');

// Размеры ячеек и поля
const blockSize = 30;
const boardWidth = 10;
const boardHeight = 20;

let board = [];
let score = 0;
let gameOver = false;
let dropCounter = 0;
let dropInterval = 1000; // в миллисекундах
let lastTime = 0;

// Инициализация игрового поля
function createBoard() {
  const board = [];
  for (let y = 0; y < boardHeight; y++) {
    board.push(Array(boardWidth).fill(0));
  }
  return board;
}

// Определение фигур Тетриса
const pieces = [
  { shape: [[1, 1, 1, 1]], color: 'cyan' }, // I
  { shape: [[1, 1], [1, 1]], color: 'yellow' }, // O
  { shape: [[0, 1, 0], [1, 1, 1]], color: 'purple' }, // T
  { shape: [[0, 1, 1], [1, 1, 0]], color: 'green' }, // S
  { shape: [[1, 1, 0], [0, 1, 1]], color: 'red' }, // Z
  { shape: [[1, 0, 0], [1, 1, 1]], color: 'blue' }, // J
  { shape: [[0, 0, 1], [1, 1, 1]], color: 'orange' } // L
];

// Текущая фигура
let player = {
  pos: { x: 0, y: 0 },
  piece: null,
  collided: false
};

// Создание новой фигуры
function createPiece() {
  const piece = pieces[Math.floor(Math.random() * pieces.length)];
  return {
    pos: { x: Math.floor(boardWidth / 2) - Math.floor(piece.shape[0].length / 2), y: 0 },
    piece: piece,
    collided: false
  };
}

// Рисование фигуры на поле
function drawPiece() {
  const shape = player.piece.shape;
  const color = player.piece.color;

  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (shape[y][x] !== 0) {
        drawBlock(player.pos.x + x, player.pos.y + y, color);
      }
    }
  }
}

// Рисование блока
function drawBlock(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * blockSize, y * blockSize, blockSize, blockSize);
  ctx.strokeStyle = '#000';
  ctx.strokeRect(x * blockSize, y * blockSize, blockSize, blockSize);
}

// Отрисовка игрового поля
function drawBoard() {
  for (let y = 0; y < boardHeight; y++) {
    for (let x = 0; x < boardWidth; x++) {
      if (board[y][x]) {
        drawBlock(x, y, board[y][x]);
      }
    }
  }
}

// Основная функция отрисовки
function draw() {
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawBoard();
  drawPiece();
}

// Проверка столкновений
function collide(board, piece, offset) {
  const shape = piece.piece.shape;
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (shape[y][x] !== 0) {
        const newX = piece.pos.x + x + offset.x;
        const newY = piece.pos.y + y + offset.y;

        if (
          newX < 0 ||
          newX >= boardWidth ||
          newY >= boardHeight ||
          (newY >= 0 && board[newY][newX] !== 0)
        ) {
          return true;
        }
      }
    }
  }
  return false;
}

// Вращение фигуры
function rotate(shape) {
  const N = shape.length;
  const result = [];
  for (let i = 0; i < N; i++) {
    result.push([]);
    for (let j = 0; j < N; j++) {
      result[i][j] = shape[N - j - 1][i];
    }
  }
  return result;
}

function playerRotate() {
  const originalShape = player.piece.shape;
  player.piece.shape = rotate(player.piece.shape);
  if (collide(board, player, { x: 0, y: 0 })) {
    player.piece.shape = originalShape;
  }
}

// Сброс фигуры
function playerReset() {
  player.piece = pieces[Math.floor(Math.random() * pieces.length)];
  player.pos.y = 0;
  player.pos.x = Math.floor(boardWidth / 2) - Math.floor(player.piece.shape[0].length / 2);

  if (collide(board, player, { x: 0, y: 0 })) {
    gameOver = true;
  }
}

// Слияние фигуры с полем
function merge() {
  const shape = player.piece.shape;
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (shape[y][x] !== 0) {
        board[player.pos.y + y][player.pos.x + x] = player.piece.color;
      }
    }
  }
}

// Удаление заполненных строк
function sweepRows() {
  let rowCount = 0;
  outer: for (let y = board.length - 1; y >= 0; y--) {
    for (let x = 0; x < board[y].length; x++) {
      if (board[y][x] === 0) {
        continue outer;
      }
    }

    const row = board.splice(y, 1)[0].fill(0);
    board.unshift(row);
    rowCount++;
    y++;
  }

  if (rowCount > 0) {
    score += rowCount * 10;
    document.getElementById('score').textContent = score;

    // Увеличиваем скорость каждые 50 очков
    dropInterval = Math.max(100, 1000 - Math.floor(score / 50) * 50);
  }
}

// Обработка управления
document.addEventListener('keydown', event => {
  if (gameOver) return;

  switch (event.keyCode) {
    case 37: // ←
      if (!collide(board, player, { x: -1, y: 0 })) {
        player.pos.x--;
      }
      break;
    case 39: // →
      if (!collide(board, player, { x: 1, y: 0 })) {
        player.pos.x++;
      }
      break;
    case 40: // ↓
      if (!collide(board, player, { x: 0, y: 1 })) {
        player.pos.y++;
      }
      break;
    case 38: // ↑
      playerRotate();
      break;
  }
});

// Кнопка перезапуска
document.getElementById('restart-btn').addEventListener('click', () => {
  board = createBoard();
  score = 0;
  gameOver = false;
  dropInterval = 1000;
  document.getElementById('score').textContent = score;
  playerReset();
});

// Основной игровой цикл
function update(time = 0) {
  const deltaTime = time - lastTime;
  lastTime = time;

  dropCounter += deltaTime;
  if (dropCounter > dropInterval) {
    if (!collide(board, player, { x: 0, y: 1 })) {
      player.pos.y++;
    } else {
      merge();
      sweepRows();
      playerReset();
    }
    dropCounter = 0;
  }

  draw();

  if (!gameOver) {
    requestAnimationFrame(update);
  } else {
    alert('Игра окончена! Счёт: ' + score);
  }
}

// Запуск игры
board = createBoard();
playerReset();
update();