// Variáveis globais
let currentPage = 1;
let quizProgress = 1;
let mazeCompleted = false;

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    // Iniciar música de fundo
    const music = document.getElementById('bgMusic');
    
    // Tentar tocar música automaticamente
    music.play().catch(e => {
        console.log('Autoplay bloqueado. Música tocará após primeira interação.');
    });
    
    // Garantir que música toque após primeira interação
    document.addEventListener('click', function playMusic() {
        music.play();
        document.removeEventListener('click', playMusic);
    }, { once: true });
    
    // Evento do presente
    const giftBox = document.getElementById('giftBox');
    giftBox.addEventListener('click', openGift);
    
    // Inicializar labirinto
    initMaze();
});

// Função para abrir o presente
function openGift() {
    const giftBox = document.getElementById('giftBox');
    const giftMessage = document.querySelector('.gift-message');
    
    // Animação de abertura
    giftBox.style.animation = 'none';
    giftBox.style.transform = 'scale(1.2)';
    
    // Criar explosão de corações
    createHeartsExplosion();
    
    setTimeout(() => {
        giftMessage.textContent = 'Preparando sua surpresa...';
        setTimeout(() => {
            changePage(2);
        }, 2000);
    }, 1000);
}

// Criar explosão de corações
function createHeartsExplosion() {
    const container = document.createElement('div');
    container.className = 'floating-hearts';
    document.body.appendChild(container);
    
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.className = 'floating-heart';
            heart.textContent = '❤️';
            heart.style.left = Math.random() * window.innerWidth + 'px';
            heart.style.top = window.innerHeight / 2 + 'px';
            container.appendChild(heart);
            
            setTimeout(() => heart.remove(), 3000);
        }, i * 100);
    }
    
    setTimeout(() => container.remove(), 5000);
}

// Mudar de página
function changePage(pageNumber) {
    const currentPageEl = document.getElementById(`page${currentPage}`);
    const nextPageEl = document.getElementById(`page${pageNumber}`);
    
    currentPageEl.classList.add('fade-out');
    
    setTimeout(() => {
        currentPageEl.classList.remove('active', 'fade-out');
        nextPageEl.classList.add('active');
        currentPage = pageNumber;
    }, 1000);
}

// ========== LABIRINTO ==========
let canvas, ctx;
let player, goal;
let maze = [];
let cellSize = 40;
let cols, rows;

function initMaze() {
    canvas = document.getElementById('mazeCanvas');
    if (!canvas) return;
    
    ctx = canvas.getContext('2d');
    
    // Configurar tamanho do canvas
    const maxWidth = Math.min(window.innerWidth * 0.8, 800);
    const maxHeight = Math.min(window.innerHeight * 0.6, 600);
    
    cols = Math.floor(maxWidth / cellSize);
    rows = Math.floor(maxHeight / cellSize);
    
    canvas.width = cols * cellSize;
    canvas.height = rows * cellSize;
    
    // Posições iniciais
    player = { x: 0, y: 0 };
    goal = { x: cols - 1, y: rows - 1 };
    
    // Gerar labirinto
    generateMaze();
    
    // Controles
    document.addEventListener('keydown', handleKeyPress);
    
    // Desenhar
    drawMaze();
}

function generateMaze() {
    // Criar grid
    for (let y = 0; y < rows; y++) {
        maze[y] = [];
        for (let x = 0; x < cols; x++) {
            maze[y][x] = {
                x: x,
                y: y,
                walls: { top: true, right: true, bottom: true, left: true },
                visited: false
            };
        }
    }
    
    // Gerar labirinto usando DFS
    let stack = [];
    let current = maze[0][0];
    current.visited = true;
    
    while (true) {
        let neighbors = getUnvisitedNeighbors(current);
        
        if (neighbors.length > 0) {
            let next = neighbors[Math.floor(Math.random() * neighbors.length)];
            stack.push(current);
            removeWalls(current, next);
            next.visited = true;
            current = next;
        } else if (stack.length > 0) {
            current = stack.pop();
        } else {
            break;
        }
    }
    
    // Criar alguns caminhos extras para facilitar
    for (let i = 0; i < Math.floor(cols * rows * 0.1); i++) {
        let x = Math.floor(Math.random() * cols);
        let y = Math.floor(Math.random() * rows);
        let cell = maze[y][x];
        
        if (Math.random() > 0.5 && x < cols - 1) {
            cell.walls.right = false;
            maze[y][x + 1].walls.left = false;
        } else if (y < rows - 1) {
            cell.walls.bottom = false;
            maze[y + 1][x].walls.top = false;
        }
    }
}

function getUnvisitedNeighbors(cell) {
    let neighbors = [];
    let { x, y } = cell;
    
    if (y > 0 && !maze[y - 1][x].visited) neighbors.push(maze[y - 1][x]);
    if (x < cols - 1 && !maze[y][x + 1].visited) neighbors.push(maze[y][x + 1]);
    if (y < rows - 1 && !maze[y + 1][x].visited) neighbors.push(maze[y + 1][x]);
    if (x > 0 && !maze[y][x - 1].visited) neighbors.push(maze[y][x - 1]);
    
    return neighbors;
}

function removeWalls(current, next) {
    let dx = current.x - next.x;
    let dy = current.y - next.y;
    
    if (dx === 1) {
        current.walls.left = false;
        next.walls.right = false;
    } else if (dx === -1) {
        current.walls.right = false;
        next.walls.left = false;
    }
    
    if (dy === 1) {
        current.walls.top = false;
        next.walls.bottom = false;
    } else if (dy === -1) {
        current.walls.bottom = false;
        next.walls.top = false;
    }
}

function drawMaze() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Desenhar células
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            let cell = maze[y][x];
            let px = x * cellSize;
            let py = y * cellSize;
            
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 3;
            
            if (cell.walls.top) {
                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.lineTo(px + cellSize, py);
                ctx.stroke();
            }
            if (cell.walls.right) {
                ctx.beginPath();
                ctx.moveTo(px + cellSize, py);
                ctx.lineTo(px + cellSize, py + cellSize);
                ctx.stroke();
            }
            if (cell.walls.bottom) {
                ctx.beginPath();
                ctx.moveTo(px, py + cellSize);
                ctx.lineTo(px + cellSize, py + cellSize);
                ctx.stroke();
            }
            if (cell.walls.left) {
                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.lineTo(px, py + cellSize);
                ctx.stroke();
            }
        }
    }
    
    // Desenhar objetivo (Gabriel)
    ctx.fillStyle = '#4a90e2';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('👨', goal.x * cellSize + cellSize / 2, goal.y * cellSize + cellSize / 2);
    
    // Desenhar jogador (Natalia)
    ctx.fillStyle = '#ff0080';
    ctx.fillText('👩', player.x * cellSize + cellSize / 2, player.y * cellSize + cellSize / 2);
}

function handleKeyPress(e) {
    if (currentPage !== 2 || mazeCompleted) return;
    
    let newX = player.x;
    let newY = player.y;
    let cell = maze[player.y][player.x];
    
    switch(e.key) {
        case 'ArrowUp':
            if (!cell.walls.top) newY--;
            break;
        case 'ArrowDown':
            if (!cell.walls.bottom) newY++;
            break;
        case 'ArrowLeft':
            if (!cell.walls.left) newX--;
            break;
        case 'ArrowRight':
            if (!cell.walls.right) newX++;
            break;
        default:
            return;
    }
    
    e.preventDefault();
    
    if (newX >= 0 && newX < cols && newY >= 0 && newY < rows) {
        player.x = newX;
        player.y = newY;
        drawMaze();
        
        // Verificar se chegou ao objetivo
        if (player.x === goal.x && player.y === goal.y) {
            mazeCompleted = true;
            celebrateMazeCompletion();
        }
    }
}

function celebrateMazeCompletion() {
    // Animação de vitória
    ctx.fillStyle = 'rgba(255, 215, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 32px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText('Você me encontrou! ❤️', canvas.width / 2, canvas.height / 2);
    
    createHeartsExplosion();
    
    setTimeout(() => {
        changePage(3);
    }, 3000);
}

// ========== QUIZ ==========
function checkAnswer(questionNum, isCorrect) {
    const questionBox = document.getElementById(`question${questionNum}`);
    const buttons = questionBox.querySelectorAll('button');
    
    buttons.forEach(btn => {
        btn.disabled = true;
        if (btn.onclick.toString().includes('true')) {
            btn.classList.add('correct');
        } else if (!isCorrect && btn === event.target) {
            btn.classList.add('wrong');
        }
    });
    
    if (isCorrect) {
        createHeartsExplosion();
        
        setTimeout(() => {
            if (questionNum < 3) {
                questionBox.classList.add('hidden');
                document.getElementById(`question${questionNum + 1}`).classList.remove('hidden');
            } else {
                // Quiz completo, ir para galeria de fotos
                setTimeout(() => {
                    changePage(4);
                }, 1500);
            }
        }, 1500);
    } else {
        setTimeout(() => {
            buttons.forEach(btn => {
                btn.disabled = false;
                btn.classList.remove('wrong');
            });
        }, 1000);
    }
}

// Navegação manual com botões - sem avanço automático

// ========== REINICIAR EXPERIÊNCIA ==========
function restartExperience() {
    // Resetar variáveis
    currentPage = 1;
    quizProgress = 1;
    mazeCompleted = false;
    
    // Resetar quiz
    document.querySelectorAll('.question-box').forEach((q, i) => {
        if (i === 0) {
            q.classList.remove('hidden');
        } else {
            q.classList.add('hidden');
        }
        q.querySelectorAll('button').forEach(btn => {
            btn.disabled = false;
            btn.classList.remove('correct', 'wrong');
        });
    });
    
    // Resetar labirinto
    player = { x: 0, y: 0 };
    generateMaze();
    drawMaze();
    
    // Voltar para página 1
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById('page1').classList.add('active');
    
    // Reiniciar evento do presente
    const giftBox = document.getElementById('giftBox');
    giftBox.style.animation = 'float 3s ease-in-out infinite';
    giftBox.style.transform = '';
    document.querySelector('.gift-message').textContent = 'Clique no presente para abrir...';
}
