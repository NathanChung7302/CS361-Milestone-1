// Elemental Color Battle
// Milestone #1 prototype using only HTML, CSS, and JavaScript.

// These are the colors used by the player and enemy.
const colors = [
  { name: "Red", hex: "#dc2626" },
  { name: "Blue", hex: "#2563eb" },
  { name: "Green", hex: "#16a34a" },
  { name: "Yellow", hex: "#eab308" },
  { name: "Purple", hex: "#7c3aed" },
  { name: "Orange", hex: "#f97316" },
  { name: "Pink", hex: "#db2777" },
  { name: "Teal", hex: "#0d9488" }
];

// Strong color relationships for the game.
const strongMatchups = {
  Red: "Green",
  Green: "Blue",
  Blue: "Red",
  Yellow: "Purple",
  Purple: "Orange",
  Orange: "Yellow",
  Pink: "Teal",
  Teal: "Pink"
};

let playerHp = 100;
let enemyHp = 100;
let enemyColor = colors[0];
let playerPalette = [];
let selectedButton = null;
let battleOver = false;

const menuScreen = document.getElementById("menuScreen");
const howToPlayScreen = document.getElementById("howToPlayScreen");
const battleScreen = document.getElementById("battleScreen");

const startGameBtn = document.getElementById("startGameBtn");
const howToPlayBtn = document.getElementById("howToPlayBtn");
const helpBackBtn = document.getElementById("helpBackBtn");
const battleBackBtn = document.getElementById("battleBackBtn");
const generatePaletteBtn = document.getElementById("generatePaletteBtn");
const resetBattleBtn = document.getElementById("resetBattleBtn");

const playerHpText = document.getElementById("playerHp");
const enemyHpText = document.getElementById("enemyHp");
const enemyColorBox = document.getElementById("enemyColorBox");
const enemyColorName = document.getElementById("enemyColorName");
const paletteButtons = document.getElementById("paletteButtons");
const selectedColorText = document.getElementById("selectedColorText");
const damageText = document.getElementById("damageText");
const resultText = document.getElementById("resultText");
const nextStepText = document.getElementById("nextStepText");

// Show only one screen at a time.
function showScreen(screen) {
  menuScreen.classList.add("hidden");
  howToPlayScreen.classList.add("hidden");
  battleScreen.classList.add("hidden");

  screen.classList.remove("hidden");
}

// Pick a random color from the color list.
function getRandomColor() {
  const randomIndex = Math.floor(Math.random() * colors.length);
  return colors[randomIndex];
}

// Update the HP text on the page.
function updateHpDisplay() {
  playerHpText.textContent = playerHp;
  enemyHpText.textContent = enemyHp;
}

// Start a fresh battle.
function startNewBattle() {
  playerHp = 100;
  enemyHp = 100;
  playerPalette = [];
  selectedButton = null;
  battleOver = false;

  enemyColor = getRandomColor();
  enemyColorBox.style.backgroundColor = enemyColor.hex;
  enemyColorName.textContent = enemyColor.name;

  paletteButtons.innerHTML = "";
  selectedColorText.textContent = "None";
  damageText.textContent = "0";
  resultText.textContent = "Start by generating a palette.";
  nextStepText.textContent = "Next step: generate a palette to receive five color abilities.";

  updateHpDisplay();
}

// Create five random color buttons for the player.
function generatePalette() {
  if (battleOver) {
    resultText.textContent = "The battle is over. Reset the battle to play again.";
    return;
  }

  playerPalette = [];
  selectedButton = null;
  paletteButtons.innerHTML = "";
  selectedColorText.textContent = "None";
  damageText.textContent = "0";

  for (let i = 0; i < 5; i++) {
    const color = getRandomColor();
    playerPalette.push(color);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "color-button";
    button.style.backgroundColor = color.hex;
    button.textContent = `${i + 1}. ${color.name}`;

    button.addEventListener("click", function () {
      attackWithColor(i);
    });

    paletteButtons.appendChild(button);
  }

  resultText.textContent = "Palette generated. Choose one color to attack.";
  nextStepText.textContent = "Next step: click a color button or press a number key from 1-5.";
}

// Decide whether an attack is strong, neutral, weak, or same color.
function getAttackResult(playerColor) {
  if (playerColor.name === enemyColor.name) {
    return { type: "Same Color (Weak)", damage: 10 };
  }

  if (strongMatchups[playerColor.name] === enemyColor.name) {
    return { type: "Strong", damage: 40 };
  }

  if (strongMatchups[enemyColor.name] === playerColor.name) {
    return { type: "Weak", damage: 10 };
  }

  return { type: "Neutral", damage: 20 };
}

// Attack the enemy with one palette color.
function attackWithColor(index) {
  if (battleScreen.classList.contains("hidden")) {
    return;
  }

  if (battleOver) {
    resultText.textContent = "The battle is over. Reset the battle to play again.";
    return;
  }

  const playerColor = playerPalette[index];
  const button = paletteButtons.children[index];

  if (!playerColor || !button) {
    resultText.textContent = "Generate a palette before attacking.";
    return;
  }

  const attackResult = getAttackResult(playerColor);
  enemyHp = Math.max(0, enemyHp - attackResult.damage);

  if (enemyHp > 0) {
    playerHp = Math.max(0, playerHp - 15);
  }

  if (selectedButton !== null) {
    selectedButton.classList.remove("selected");
  }

  selectedButton = button;
  selectedButton.classList.add("selected");

  selectedColorText.textContent = playerColor.name;
  damageText.textContent = attackResult.damage;
  updateHpDisplay();
  showResultMessage(playerColor, attackResult);
}

// Give feedback after each attack.
function showResultMessage(playerColor, attackResult) {
  if (enemyHp === 0) {
    resultText.textContent = `${attackResult.type} attack! ${playerColor.name} dealt ${attackResult.damage} damage. You win!`;
    nextStepText.textContent = "Next step: reset the battle or go back to the menu.";
    battleOver = true;
    return;
  }

  if (playerHp === 0) {
    resultText.textContent = `${attackResult.type} attack! ${playerColor.name} dealt ${attackResult.damage} damage, but the enemy wins.`;
    nextStepText.textContent = "Next step: reset the battle and try again.";
    battleOver = true;
    return;
  }

  resultText.textContent = `${attackResult.type} attack! ${playerColor.name} dealt ${attackResult.damage} damage.`;
  nextStepText.textContent = "Next step: attack again, or generate a new palette for different choices.";
}

// Ask before resetting so the player does not lose progress by accident.
function confirmResetBattle() {
  const wantsReset = confirm("Reset the battle and lose current progress?");

  if (wantsReset) {
    startNewBattle();
    resultText.textContent = "Battle reset. Generate a palette to begin.";
  } else {
    resultText.textContent = "Reset canceled. Continue the current battle.";
  }
}

// Number keys 1-5 are another way to attack.
function handleNumberKey(event) {
  const numberPressed = Number(event.key);

  if (numberPressed >= 1 && numberPressed <= 5) {
    attackWithColor(numberPressed - 1);
  }
}

startGameBtn.addEventListener("click", function () {
  startNewBattle();
  showScreen(battleScreen);
});

howToPlayBtn.addEventListener("click", function () {
  showScreen(howToPlayScreen);
});

helpBackBtn.addEventListener("click", function () {
  showScreen(menuScreen);
});

battleBackBtn.addEventListener("click", function () {
  showScreen(menuScreen);
});

generatePaletteBtn.addEventListener("click", generatePalette);
resetBattleBtn.addEventListener("click", confirmResetBattle);
document.addEventListener("keydown", handleNumberKey);

// The app begins on the main menu.
startNewBattle();
showScreen(menuScreen);
