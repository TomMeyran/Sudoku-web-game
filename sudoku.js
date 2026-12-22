/*
Sudoku web game in various sizes.
*/
//variables
const enterPage = document.getElementById('login');
const chooseDifficultyPage = document.getElementById('chooseDifficultyPage');
const gamePage = document.getElementById('gamePage');
const winPage = document.getElementById('winPage');
const difficultySetting = document.getElementsByClassName('difficultySetting');
const halloPlayer = document.getElementById('halloPlayer');
const easy = document.getElementById('easy');
const manageable = document.getElementById('manageable');
const hard = document.getElementById('hard');
const back = document.getElementById('back');
const numberButtons = document.getElementById('numberButtons');
const colorChangeButtons = document.getElementById('colorChangeButtons');
const checkAnswer = document.getElementById('checkAnswer');
const size= document.getElementsByClassName('size');
let sizeOfSudoku= 9;
let sizeFlag= false;
let numberOfCellsToShow = 0;
let boxHeight= 9;
let boxWidth= 9;
let difficultyAlert= document.createElement('div');
let difficultyFontSize= 16;   
let board = document.getElementById('board');
let staticCells= [];
let dynamicCells= [];
let loadedButtonValue= NaN;
let playerMatrix=[];    // player's solution
let gameMatrix= [];     // real solution
let emptyCells= [];     
// sets for player marked cells
let blueCells= new Set();       
let orangeCells= new Set();
let greenCells= new Set();
// user info
const recognizedUsernames = ['abcd', 'Tim Davis', 'Nefertiti'];
const tokenUsername = ['!', '#', '$'];
const recognizedPasswords = ['1234', '0000', '8888'];
const tokenPassword = ['!', '#', '$'];


//functions
function switchPages(confirmation, swichTo) {
    let pages= [enterPage, chooseDifficultyPage, gamePage, winPage];
    if(confirmation){
        for(let i=0; i < pages.length; i++){ // clear all pages
            pages[i].style.display= 'none';
        }
        if (swichTo == 'login') {
            enterPage.style.display = 'flex';
        } else if (swichTo == 'chooseDifficultyPage') {
            chooseDifficultyPage.style.display= 'flex';
        } else if (swichTo == 'gamePage') {
            gamePage.style.display = 'flex';
            makeNumberButtons();
        } else if (swichTo == 'winPage') {
            resetBoard();
            winPage.style.display = 'flex';
        } else {
            throw new Error('Game is resting, try again later');
        }
    }
}

// the password and username handling in this is just a placeholder to an actual system that would include 
// registration and users management.
function getUsername() {
    let username = document.getElementById('username').value; //must be inside the function or it will read when the screen starts
    for (let i = 0; i < recognizedUsernames.length; i++) {
        if (username == recognizedUsernames[i]) {
            halloPlayer.innerHTML = `Hallo ${recognizedUsernames[i]}! <br>
                                     Please select the difficulty.`;
            return [tokenUsername[i], recognizedUsernames[i]];
        }
    }    
    return [false, username];
}


function getPassword() {
    let password = document.getElementById('password').value;
    for (let i = 0; i < recognizedPasswords.length; i++) {
        if (password == recognizedPasswords[i]) {
            return tokenPassword[i];
        } 
    }
    return false;
}


function verify(arr, passToken) {
    let nameToken = arr[0];
    let username = arr[1];
    if (nameToken == passToken) {
        let user = username;
        return true;
    }else{
        alert(`Incorrect password. Contact customer support or provide a valid one.`);
    }
    return false;
}


function login() {
    let username = getUsername();
    let pass = getPassword();
    if(!username[0]){
        alert(`${username[1]} is not registered.`);
        return;
    }
    else if(!pass){
        alert(`Incorrect password. Contact customer support or provide a valid one.`);
        return;
    }
        switchPages(verify(username,pass),'chooseDifficultyPage');
}


function makeNumberButtons(){
    for(let i=0; i < sizeOfSudoku; i++){ // create numberButtons that insert number in the matrix
        let button= document.createElement('button');
        button= numberButtons.appendChild(button);
        button.className= 'numButton';
        button.id= i+1;
        button.value= i+1;
        button.innerHTML= i+1;
        button.style.backgroundColor= 'gold';
        button.onclick= ()=> numberAndColor(button);
    }
        let button= document.createElement('button');   // create a button to erase numbers from the matrix
        button= numberButtons.appendChild(button);
        button.className= 'numButton';
        button.value= ' ';
        button.id= 'eraseNumberButton';
        button.onclick= ()=> numberAndColor(button);
}


function setSize(button) { // set size of game
    for(let i=0; i < document.getElementsByClassName('size').length; i++){
        let sizes= document.getElementsByClassName('size')[i].style.backgroundColor= 'gold';
    }
    sizeOfSudoku = Number(button.value);
    sizeFlag= true;
    button.style.backgroundColor = `rgb(${window.getComputedStyle(button).backgroundColor.match(/\d+/g).map(n => Math.max(0, n - 70)).join(',')})`; // css string to darken the button
    boxHeight=Math.floor(Math.sqrt(sizeOfSudoku));
    while(!Number.isInteger(sizeOfSudoku / boxHeight)){
        boxHeight--;
    }
    boxWidth= sizeOfSudoku / boxHeight;
}


function setDifficulty(button) { // set number of visible cells 
    if(sizeFlag){
        numberOfCellsToShow = Math.floor((Number(button.value) / 100) * sizeOfSudoku**2);
        displayGame(numberOfCellsToShow, createNewMatrix());
        switchPages(true, 'gamePage');
    } else if(!difficultyAlert.innerHTML == ''){
        difficultyFontSize += 20;
        let fontSizeUnit= 'px'
        difficultyAlert.style.fontSize= difficultyFontSize + fontSizeUnit;
        difficultyAlert.style.fontWeight= 'Bold';
        difficultyAlert.style.color= 'red';
    } else{
        difficultyAlert.innerHTML= 'First choose a size, then difficulty';
        difficultyAlert.display= 'flex';
        difficultyAlert.style.textAlign= 'center';
        chooseDifficultyPage.appendChild(difficultyAlert);
    }
}


function randInRange(min, max) { //returns a number between the min and max
    let rand = Math.floor(Math.random() * (max+1-min)+min);
    return rand;
}


function preventDuplicates(arr, rangeMax) { //prevent duplicates
    let singleAppearance= [];
    for (let i = 0; i < arr.length; i++) {
        singleAppearance.push(arr[i]); 
        for (let k = 0; k < arr.length; k++) {
            if(arr[i] == arr[k] && i != k){
                while(singleAppearance.indexOf(arr[k]) != -1){
                    arr[k] = randInRange(0, rangeMax-1);
                }
            }
        }
    }
    staticCells= singleAppearance;
}


function compareNumbers(a, b) {
    return a - b;
  }


function displayGame(numberOfCellsToShow, matrix) {
    let numOfCells = matrix[0].length * matrix.length;
    let playerMatrixRow=[];
    staticCells= [];
    for (let i = 0; i < numberOfCellsToShow; i++) { // fills indices of cells
        staticCells.push(randInRange(0, numOfCells-1));
    }
    preventDuplicates(staticCells, numOfCells);
    staticCells.sort(compareNumbers); 
    for (let rowIndex = 0; rowIndex < matrix.length; rowIndex++) {
        let row = document.createElement('tr');
        row.id = `row-${rowIndex}`;
        for (let columnIndex = 0; columnIndex < matrix.length; columnIndex++) {
            let cell = document.createElement('td');
            cell.dataset.row= rowIndex;
            cell.dataset.column= columnIndex
            cell.style.border= '1px solid black';
            if(rowIndex % boxHeight == 0){ 
                cell.style.borderTop = '3px solid black';
            }
            if(columnIndex % boxWidth == 0){
                cell.style.borderLeft = '3px solid black';
            }
            cell.style.minHeight= '40px';
            cell.style.minWidth= '40px';
            cell.style.textAlign= 'center';
            if(staticCells.indexOf(rowIndex*sizeOfSudoku+columnIndex) != -1){ // if the cell number in the matrix matches the position, show the content of the cell
                cell.innerText= matrix[rowIndex][columnIndex];
                cell.dataset.isStatic= true;
                if(playerMatrixRow.length < sizeOfSudoku){
                    playerMatrixRow.push(matrix[rowIndex][columnIndex]);
                    if(playerMatrixRow.length == sizeOfSudoku && playerMatrix.length == sizeOfSudoku-1){ //condition to push the last row to playerMatrix 
                        playerMatrix.push(playerMatrixRow);
                    }
                } else{
                    playerMatrix.push(playerMatrixRow);
                    playerMatrixRow=[];
                    playerMatrixRow.push(matrix[rowIndex][columnIndex]);
                }
                row.appendChild(cell);
            } else {
                cell.innerText= ' ';
                cell.dataset.isStatic= false;
                if(playerMatrixRow.length < sizeOfSudoku){
                    playerMatrixRow.push(' ');
                    if(playerMatrixRow.length == sizeOfSudoku && playerMatrix.length == sizeOfSudoku-1){ //condition to push the last row to playerMatrix 
                        playerMatrix.push(playerMatrixRow);
                    }

                } else{
                    playerMatrix.push(playerMatrixRow);
                    playerMatrixRow=[];
                    playerMatrixRow.push(' ');
                }
                cell.style.backgroundColor= 'gold';
                cell.addEventListener('click', () => {fillMatrix(cell);});
                row.appendChild(cell);
            }
        }
        board.appendChild(row);
    }
}



// creates the matrix and makes sure the rules are kept.
function createNewMatrix(){
    let matrixStartTime= Date.now();
    gameMatrix= Array.from({length:sizeOfSudoku}, () => Array.from({length:sizeOfSudoku}, ()=>0)); // fill matrix with 0s
    let row=0; // row of the current cell, recalculated from i after every step
    let column=0; // column of the current cell, recalculated from i after every step
    let potentialNumbersArr = Array.from({length: sizeOfSudoku}, () => Array.from({length:sizeOfSudoku}, () => Array.from({length:sizeOfSudoku}, (_,i)=>i+1)));
    let matrixTimeNow= 0;
    for(let i=0; i < sizeOfSudoku**2; i++, row=Math.floor(i/sizeOfSudoku), column=i%sizeOfSudoku){ 
        matrixTimeNow= Date.now();
        if(compareNumbers(matrixTimeNow, matrixStartTime) > 600){ // 600ms is in average the time that a matrix of up to 20 numbers can be created in, considering that a few attempts are likely.
            createNewMatrix();                                      
            break;
        } 
        let potentialNumbers = potentialNumbersArr[row][column];
        if(potentialNumbers.length == 0){
            gameMatrix[row][column] = 0;
            i-=2;                           // go back one cell, -2 due to the i++ at the end of this loop
            potentialNumbersArr[row][column] = Array.from({length:sizeOfSudoku}, (_,i)=>i+1); // reset potentialNumbers for this cell
            continue;
        }
        let chosenNumber= potentialNumbers[randInRange(0, potentialNumbers.length-1)]; // chooses a rand number from the allowed numbers of a cell
        gameMatrix[row][column]= chosenNumber;
        potentialNumbers.splice(potentialNumbers.indexOf(chosenNumber), 1); // remove chosen number from potentialNumbers
        // checks for duplicate numbers in column, row and box
        let flagBadCell= false;
        for(let c=0; c < row; c++){ // check if the chosen number is already in the column (only the rows above are filled)
            if(gameMatrix[c][column] == chosenNumber){
                flagBadCell= true; // mark the collision, the decision is made after all checks
                break;
            }
        }
        for(let c=0; c < column; c++){ // check if the chosen number is already in the row (only the cells to the left are filled)
            if(gameMatrix[row][c] == chosenNumber){
                flagBadCell= true;
                break;
            }
        }
        let boxRow= row - row%boxHeight;
        let boxColumn= column - column%boxWidth;
        for(let d=0; d < sizeOfSudoku; d++, boxRow= (row - row%boxHeight) + Math.floor(d/boxWidth), boxColumn= (column - column%boxWidth) + (d%boxWidth)){ 
            if(gameMatrix[boxRow][boxColumn] == chosenNumber && (boxRow != row || boxColumn != column)){
                flagBadCell= true;
                break;
            }
        }
    if(flagBadCell){
        i--;
    }
    }
    return gameMatrix;
}


function checkMatrix(gameMatrix, playerMatrix){
    emptyCells= [];
    let mistakeCells=[];
    let playerMatrixCell= [];
    for(let i=0; i < sizeOfSudoku**2; i++){
        playerMatrixCell= board.rows[Math.floor(i / sizeOfSudoku)].cells[i % sizeOfSudoku];
        // set dynamic cells that are marked as mistakes back to their color
        if(playerMatrixCell.dataset.isStatic == 'false' && playerMatrixCell.playerMark){
            playerMatrixCell.style.backgroundColor= 'gold';
        }  
        if(playerMatrixCell.dataset.isStatic == 'true'){continue;} // skip static cells
        if(playerMatrixCell.innerHTML == ' '){ // skip empty cells
            emptyCells.push(playerMatrixCell);
            continue;
        }
        if(blueCells.has(playerMatrixCell)){playerMatrixCell.style.backgroundColor= 'blue';}           // return player painted cells to their painted color
        if(orangeCells.has(playerMatrixCell)){playerMatrixCell.style.backgroundColor= 'orangered';}    
        if(greenCells.has(playerMatrixCell)){playerMatrixCell.style.backgroundColor= 'green';}         
        let row= Array.from(board.rows[Math.floor(i / sizeOfSudoku)].cells, cell => Number(cell.innerHTML));
        let column= Array.from(board.rows, r => Number(r.cells[i % sizeOfSudoku].innerHTML));
        let rowNumberOfBox = Math.floor(i / sizeOfSudoku), cellOfBox = i % sizeOfSudoku;
        let boxRow= rowNumberOfBox - rowNumberOfBox % boxHeight, boxColumn= cellOfBox - cellOfBox % boxWidth;
        let box= Array.from({length: sizeOfSudoku}, (_,d) => Number(board.rows[boxRow + Math.floor(d / boxWidth)].cells[boxColumn + d % boxWidth].innerHTML));
        let PlayerMatrixCellValue= Number(playerMatrixCell.innerHTML);
        let mistakeFlag= false  
        playerMatrixCell.playerMark= false;
        if(row.indexOf(PlayerMatrixCellValue) != row.lastIndexOf(PlayerMatrixCellValue)){mistakeFlag = true;} // mark mistakes in rows
        if(column.indexOf(PlayerMatrixCellValue) != column.lastIndexOf(PlayerMatrixCellValue)){mistakeFlag = true;} // mark mistakes in columns
        if(box.indexOf(PlayerMatrixCellValue) != box.lastIndexOf(PlayerMatrixCellValue)){mistakeFlag = true;} //mark mistakes in boxes
        if(mistakeFlag){
            mistakeCells.push(playerMatrixCell); // add cell to mistakes
            playerMatrixCell.playerMark= true;      // flag cell as mistake
            playerMatrixCell.style.backgroundColor= 'red';
        }
    }
    if(emptyCells.length == 0 && mistakeCells.length == 0){switchPages(true, 'winPage');}
    return mistakeCells;
}


const numberAndColor = (button) => {
    // reset color buttons   
    for(let i=0; i < document.getElementsByClassName('colorChangeButton').length; i++){ // clear the color
            let colorChangeButton= document.getElementsByClassName('colorChangeButton')[i];
            colorChangeButton.style.backgroundColor= '';
    }

    // reset green highlight of number buttons
    for(let i=0; i < document.getElementsByClassName('numButton').length; i++){
        let numberButtons= document.getElementsByClassName('numButton')[i];
            numberButtons.style.backgroundColor= '';
    }
    if(button.classList.contains('colorChangeButton')){
            button.style.backgroundColor = `rgb(${window.getComputedStyle(button).backgroundColor.match(/\d+/g).map(n => Math.max(0, n - 70)).join(',')})`; // css string to darken the button
    loadedButtonValue= button.id;
    } else if(button.classList.contains('numButton')){
        button.style.backgroundColor= 'green';
        loadedButtonValue= button.value;
    }
}


function fillMatrix(cell){
    if(!isNaN(loadedButtonValue)){
        cell.innerText= loadedButtonValue;
        let index= [Number(cell.dataset.row), Number(cell.dataset.column)];
        playerMatrix[index[0]][index[1]]= Number(loadedButtonValue);
        if(emptyCells.includes(cell)){
            emptyCells.splice(emptyCells.indexOf(cell), 1);
        }
    } 
    switch (loadedButtonValue){
        case 'blue':
            cell.style.backgroundColor= 'blue'
            blueCells.add(cell);
            orangeCells.delete(cell);
            greenCells.delete(cell);
            break;
        case 'orange':
            cell.style.backgroundColor= 'orangered'
            orangeCells.add(cell);
            blueCells.delete(cell);
            greenCells.delete(cell);
            break;             
        case 'green':
            cell.style.backgroundColor= 'green'
            greenCells.add(cell);
            blueCells.delete(cell);
            orangeCells.delete(cell);
            break;
    }
}


// resets game elements
function resetBoard(){ 
        board.innerHTML= '';
        playerMatrix= [];
        staticCells= [];
        emptyCells= [];
        numberButtons.innerHTML= '';
        loadedButtonValue= NaN;
        orangeCells.clear();
        blueCells.clear();
        greenCells.clear();
        for(let i=0; i < document.getElementsByClassName('colorChangeButton').length; i++){
            let colorButtons= document.getElementsByClassName('colorChangeButton')
            colorButtons[i].style.backgroundColor= '';
        }
}