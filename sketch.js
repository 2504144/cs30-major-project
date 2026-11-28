// Rubiks Cube Simulator
// Khoi Tran
// April 29th, 2025
//
// Extra for Experts:
// - I learnt about 3D arrays
// - made my own camera that orbits around the cube
// - lots of HTML and CSS was applied
//
// Controls:
// - the cube never moves, only the camera does
// - drag the mouse to rotate the camera around the cube (no zooming)
// - each face has a key (r, l, u, d, f, b), capital letter turns it the other way
// - keys can be changed in the sidebar under Controls
// - Solve turns every move back one at a time, Reset undoes them all at once
// - every turn is animated, pressing keys fast lines the turns up in a queue

//sources
//https://www.youtube.com/watch?v=W24xhB9PO54 - very helpful in general
//w3 schools if you count that
//https://jperm.net/3x3/moves - notations


//screens - "loading" flies the camera around the cube, "game" lets you play
let state = "loading";

//colours of each side of the cube
let color = new Map();
color.set("up", "#fff700");//yellow
color.set("down", "#ffffff");//white
color.set("front", "#33daff");//blue
color.set("back", "#27ff00");//green
color.set("left", "#ff0000");//red
color.set("right", "#ff6400");//orange

//cube creation
let boxes = [];
let sideLength = 75;
let dimensions = 3;

//key binds - notation : key on keyboard
//r = turn right side clockwise, r' = turn right side counter clockwise
let keyBinds = new Map();
keyBinds.set("r", "r");
keyBinds.set("l", "l");
keyBinds.set("u", "u");
keyBinds.set("d", "d");
keyBinds.set("f", "f");
keyBinds.set("b", "b");
keyBinds.set("r'", "R");
keyBinds.set("l'", "L");
keyBinds.set("u'", "U");
keyBinds.set("d'", "D");
keyBinds.set("f'", "F");
keyBinds.set("b'", "B");

//every move - which way to turn, which layer, and the move that undoes it
//axis and spin are used for the turning animation (spin 1 = clockwise function, -1 = counter clockwise)
//layers: X axis 0 = left, 2 = right | Y axis 0 = top, 2 = bottom | Z axis 0 = back, 2 = front
let moves = new Map();
moves.set("r", { turn: turnLayerX, layer: 2, undo: "r'", axis: "x", spin: 1 });
moves.set("r'", { turn: turnLayerXCounterClockwise, layer: 2, undo: "r", axis: "x", spin: -1 });
moves.set("l", { turn: turnLayerXCounterClockwise, layer: 0, undo: "l'", axis: "x", spin: -1 });
moves.set("l'", { turn: turnLayerX, layer: 0, undo: "l", axis: "x", spin: 1 });
moves.set("u", { turn: turnLayerY, layer: 0, undo: "u'", axis: "y", spin: 1 });
moves.set("u'", { turn: turnLayerYCounterClockwise, layer: 0, undo: "u", axis: "y", spin: -1 });
moves.set("d", { turn: turnLayerYCounterClockwise, layer: 2, undo: "d'", axis: "y", spin: -1 });
moves.set("d'", { turn: turnLayerY, layer: 2, undo: "d", axis: "y", spin: 1 });
moves.set("f", { turn: turnLayerZ, layer: 2, undo: "f'", axis: "z", spin: 1 });
moves.set("f'", { turn: turnLayerZCounterClockwise, layer: 2, undo: "f", axis: "z", spin: -1 });
moves.set("b", { turn: turnLayerZCounterClockwise, layer: 0, undo: "b'", axis: "z", spin: -1 });
moves.set("b'", { turn: turnLayerZ, layer: 0, undo: "b", axis: "z", spin: 1 });

//camera - where it sits around the cube
//yaw = how far around the cube, pitch = how high above it
let camYaw = 0;
let camPitch = 0.5;

//how fast dragging the mouse turns the camera
let dragSpeed = 0.01;

//width of the sidebar, so dragging on it doesnt move the camera
let sidebarWidth = 225;

//every move you make gets saved here so Solve and Reset can undo them
let listOfMoves = [];

//animation
//moves waiting to be turned, each one is { notation, record }
//record = true means save it in listOfMoves when its done (Solve moves dont get saved)
let moveQueue = [];

//the move turning right now (null if nothing is turning)
let turning = null;

//how fast a layer turns (radians each frame) - HALF_PI is a full quarter turn
let speed = 0.15;


//one of the 27 little cubes
class Box{
  constructor(x, y, z, sideLength){
    this.sideLength = sideLength;

    //position of the middle of this cube
    this.x = x;
    this.y = y;
    this.z = z;

    //6 coloured faces, each one points in its own direction
    this.face = [
      new Face(createVector(0, 0, 1), color.get("front")),
      new Face(createVector(0, 0, -1), color.get("back")),
      new Face(createVector(0, -1, 0), color.get("up")),
      new Face(createVector(0, 1, 0), color.get("down")),
      new Face(createVector(1, 0, 0), color.get("right")),
      new Face(createVector(-1, 0, 0), color.get("left")),
    ];
  }

  display(){
    push();

    //move origin to the middle of this cube
    translate(this.x, this.y, this.z);

    //black outline between the stickers
    stroke(1);
    strokeWeight(5);

    for (let f of this.face){
      f.show();
    }

    pop();
  }

  //spin every face of this cube around an axis
  turnX(angle){
    for (let f of this.face){
      f.turnX(angle);
    }
  }

  turnY(angle){
    for (let f of this.face){
      f.turnY(angle);
    }
  }

  turnZ(angle){
    for (let f of this.face){
      f.turnZ(angle);
    }
  }
}

//one coloured sticker on a cube
class Face{
  constructor(v, c){

    //direction the face points (like 0, 0, 1 is the front)
    this.v = v;

    //colour
    this.c = c;
  }

  show(){
    push();
    fill(this.c);
    rectMode(CENTER);

    //move out from the middle of the cube to where this face sits
    translate(this.v.x * sideLength / 2, this.v.y * sideLength / 2, this.v.z * sideLength / 2);

    //turn the square so it faces the right way
    if (this.v.x > 0){
      rotateY(-HALF_PI);
    }
    else if (this.v.x < 0){
      rotateY(HALF_PI);
    }
    else if (this.v.y > 0){
      rotateX(-HALF_PI);
    }
    else if (this.v.y < 0){
      rotateX(HALF_PI);
    }
    else if (this.v.z < 0){
      rotateY(PI);
    }

    square(0, 0, sideLength);

    pop();
  }

  //rotate the face direction around the X axis
  //round() keeps the numbers as clean -1, 0, 1 so faces dont drift
  turnX(angle){
    let x = this.v.x;
    let y = round(this.v.y * cos(angle) - this.v.z * sin(angle));
    let z = round(this.v.y * sin(angle) + this.v.z * cos(angle));
    this.v = createVector(x, y, z);
  }

  //around the Y axis
  turnY(angle){
    let y = this.v.y;
    let x = round(this.v.x * cos(angle) - this.v.z * sin(angle));
    let z = round(this.v.x * sin(angle) + this.v.z * cos(angle));
    this.v = createVector(x, y, z);
  }

  //around the Z axis
  turnZ(angle){
    let z = this.v.z;
    let x = round(this.v.x * cos(angle) - this.v.y * sin(angle));
    let y = round(this.v.x * sin(angle) + this.v.y * cos(angle));
    this.v = createVector(x, y, z);
  }
}


function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);

  //3D array - 3 x 3 x 3 cubes
  for (let i = 0; i < dimensions; i++){
    for (let j = 0; j < dimensions; j++){
      for (let k = 0; k < dimensions; k++){

        //centering cubes so the middle one sits at 0, 0, 0
        let x = i * sideLength - sideLength;
        let y = j * sideLength - sideLength;
        let z = k * sideLength - sideLength;

        boxes.push(new Box(x, y, z, sideLength));
      }
    }
  }

  //hook up all the buttons in the HTML
  sideNav();
}

function draw() {
  background(255, 255, 204);//color code - #FFFFCC

  //loading screen - camera circles around the cube by itself
  if (state === "loading"){
    camYaw += 0.01;

    //slowly tilts up and down while it goes around
    camPitch = 0.5 + 0.25 * sin(frameCount * 0.007);
  }

  placeCamera();
  turnAnimation();
  addCubes();
}

//puts the camera on a ball around the cube, always looking at the middle
//the cube never moves, only the camera does
function placeCamera(){

  //how far the camera is from the cube - always the same, so no zooming
  let distance = 1.3 * (height / 2) / tan(PI / 6);

  //turning the angles into a camera position
  let camX = distance * cos(camPitch) * sin(camYaw);
  let camY = -distance * sin(camPitch);
  let camZ = distance * cos(camPitch) * cos(camYaw);

  //camera position, what it looks at (the middle of the cube), which way is up
  camera(camX, camY, camZ, 0, 0, 0, 0, 1, 0);
}

//drag the mouse to rotate the camera around the cube
function mouseDragged(){

  //only while playing, only the left mouse button, and not when dragging on the sidebar
  if (state !== "game" || mouseButton !== LEFT || mouseX < sidebarWidth){
    return;
  }

  //left and right goes around the cube
  camYaw -= movedX * dragSpeed;

  //up and down goes over and under it
  camPitch += movedY * dragSpeed;

  //stop just before straight up or down so the camera doesnt flip over
  camPitch = constrain(camPitch, -1.45, 1.45);
}

//window resizing
function windowResized(){
  resizeCanvas(windowWidth, windowHeight);
}

//draws every cube
function addCubes(){
  for (let box of boxes){

    //cubes in the turning layer get spun by the current angle
    if (turning && turning.layer.includes(box)){
      push();
      spinAround(turning.axis, turning.angle * turning.spin);
      box.display();
      pop();
    }
    else {
      box.display();
    }
  }
}

//rotates the drawing around one axis
//Y is flipped because p5's rotateY turns the opposite way to our turnY maths
function spinAround(axis, angle){
  if (axis === "x"){
    rotateX(angle);
  }
  else if (axis === "y"){
    rotateY(-angle);
  }
  else {
    rotateZ(angle);
  }
}

//runs every frame - turns the current layer a little bit more
function turnAnimation(){

  //nothing turning, start the next move in the queue
  if (!turning && moveQueue.length > 0){
    startTurn(moveQueue.shift());
  }

  if (!turning){
    return;
  }

  turning.angle += speed;

  //quarter turn done, actually move the cubes
  if (turning.angle >= HALF_PI){
    finishTurn();
  }
}

//gets a move ready to animate
function startTurn(item){
  let move = moves.get(item.notation);

  turning = {
    notation: item.notation,
    record: item.record,
    axis: move.axis,
    spin: move.spin,
    angle: 0,

    //remember which cubes are turning before they move
    layer: getLayer(move.axis, move.layer),
  };
}

//finishes the turn - moves the cubes for real
function finishTurn(){
  doMove(turning.notation);

  if (turning.record){
    listOfMoves.push(turning.notation);
  }

  turning = null;
}


//keys and rotations (rubiks notations)
function keyPressed(){

  //check which move this key is set to
  for (let [notation, assignedKey] of keyBinds){
    if (key === assignedKey){

      //add to the queue, it gets saved once its done turning
      moveQueue.push({ notation: notation, record: true });
    }
  }
}

//does a move like "r" or "f'"
function doMove(notation){
  let move = moves.get(notation);
  move.turn(move.layer);
}

//does the exact opposite of a move
function undoMove(notation){
  doMove(moves.get(notation).undo);
}


//finds the 9 cubes in one layer
//axis is "x", "y" or "z", position is 0, 1 or 2
function getLayer(axis, position){
  let layer = [];

  for (let b of boxes){
    if (b[axis] === position * sideLength - sideLength){
      layer.push(b);
    }
  }

  return layer;
}

//every turn below works the same way:
// 1. change the cube position into a grid spot (0, 1 or 2)
// 2. move it to its new grid spot (rotating 90 degrees)
// 3. change it back into a real position
// 4. spin its faces so the colours point the new way

//X layer - clockwise
function turnLayerX(xPosition){
  for (let b of getLayer("x", xPosition)){
    let y = (b.y + sideLength) / sideLength;
    let z = (b.z + sideLength) / sideLength;

    let newY = 2 - z;
    let newZ = y;

    b.y = (newY - 1) * sideLength;
    b.z = (newZ - 1) * sideLength;

    b.turnX(HALF_PI);
  }
}

//X layer - counter clockwise
function turnLayerXCounterClockwise(xPosition){
  for (let b of getLayer("x", xPosition)){
    let y = (b.y + sideLength) / sideLength;
    let z = (b.z + sideLength) / sideLength;

    let newY = z;
    let newZ = 2 - y;

    b.y = (newY - 1) * sideLength;
    b.z = (newZ - 1) * sideLength;

    b.turnX(-HALF_PI);
  }
}

//Y layer - clockwise
function turnLayerY(yPosition){
  for (let b of getLayer("y", yPosition)){
    let x = (b.x + sideLength) / sideLength;
    let z = (b.z + sideLength) / sideLength;

    let newX = 2 - z;
    let newZ = x;

    b.x = (newX - 1) * sideLength;
    b.z = (newZ - 1) * sideLength;

    b.turnY(HALF_PI);
  }
}

//Y layer - counter clockwise
function turnLayerYCounterClockwise(yPosition){
  for (let b of getLayer("y", yPosition)){
    let x = (b.x + sideLength) / sideLength;
    let z = (b.z + sideLength) / sideLength;

    let newX = z;
    let newZ = 2 - x;

    b.x = (newX - 1) * sideLength;
    b.z = (newZ - 1) * sideLength;

    b.turnY(-HALF_PI);
  }
}

//Z layer - clockwise
function turnLayerZ(zPosition){
  for (let b of getLayer("z", zPosition)){
    let x = (b.x + sideLength) / sideLength;
    let y = (b.y + sideLength) / sideLength;

    let newX = 2 - y;
    let newY = x;

    b.x = (newX - 1) * sideLength;
    b.y = (newY - 1) * sideLength;

    b.turnZ(HALF_PI);
  }
}

//Z layer - counter clockwise
function turnLayerZCounterClockwise(zPosition){
  for (let b of getLayer("z", zPosition)){
    let x = (b.x + sideLength) / sideLength;
    let y = (b.y + sideLength) / sideLength;

    let newX = y;
    let newY = 2 - x;

    b.x = (newX - 1) * sideLength;
    b.y = (newY - 1) * sideLength;

    b.turnZ(-HALF_PI);
  }
}


//buttons on sidebar
function sideNav(){
  playBtn();

  //the 3 kinds of dropdowns all open and close the same way
  dropdownToggle("control-btn");
  dropdownToggle("notation-btn");
  dropdownToggle("dropdown-btn");

  setButton();
  solve();
  reset();
}

//play button - leaves the loading screen
function playBtn(){
  //connect from HTML to JS
  let play = document.getElementsByClassName("play-btn");

  for (let i = 0; i < play.length; i++){
    play[i].addEventListener("click", function() {
      this.classList.toggle("active");

      //different screen
      state = "game";

      //take out button
      this.style.display = "none";
    });
  }
}

//opens and closes the box right under a button
function dropdownToggle(buttonClass){
  let buttons = document.getElementsByClassName(buttonClass);

  for (let i = 0; i < buttons.length; i++){
    buttons[i].addEventListener("click", function() {

      //if clicked
      this.classList.toggle("active");

      //the thing right after the button in the HTML
      let dropdownContent = this.nextElementSibling;

      //show it if its hidden, hide it if its showing
      if (dropdownContent.style.display === "block"){
        dropdownContent.style.display = "none";
      }
      else {
        dropdownContent.style.display = "block";
      }
    });
  }
}

//when set button clicked - change a key bind
function setButton(){

  //grabs element in set-btn class
  let set = document.querySelectorAll(".set-btn");

  //goes through each button
  for (let i = 0; i < set.length; i++){
    set[i].addEventListener("click", function() {

      //the row this button is in
      let each = this.parentElement;

      //which move this row is for (like "r" or "r'")
      let changeCode = each.getAttribute("code");

      //the text box in this row
      let input = each.querySelector(".input");

      //try to change the key
      let updatedKey = keySystem(changeCode, input);

      //once changed, show the new key in the box
      if (updatedKey){
        input.placeholder = updatedKey;
      }
    });
  }
}

//checks the new key is allowed, then saves it
function keySystem(changeCode, input){

  //making sure you dont just push empty value into keybinds (no white space)
  let value = input.value.trim();

  //reset input so you can change again
  input.value = "";

  //only 1 singular letter
  if (value.length !== 1){

    //telling you if key didnt work
    alert("You must have done something wrong, tsk tsk");
    return null;
  }

  //goes through maps so dont have 1 key doing 2 things
  for (let [code, assignedKey] of keyBinds){
    if (code !== changeCode && assignedKey === value){

      //tells user cant use key
      alert("Already been taken.");
      return null;
    }
  }

  //update
  keyBinds.set(changeCode, value);
  return value;
}

//self solve - undoes every move one at a time so you can watch
function solve(){
  let solveButtons = document.getElementsByClassName("solve-btn");

  for (let i = 0; i < solveButtons.length; i++){
    solveButtons[i].addEventListener("click", function() {
      this.classList.toggle("active");

      //every move so far - done ones, the one turning now, and ones still waiting
      let allMoves = listOfMoves.slice();
      if (turning && turning.record){
        allMoves.push(turning.notation);
        turning.record = false;
      }
      for (let item of moveQueue){
        if (item.record){
          allMoves.push(item.notation);
          item.record = false;
        }
      }

      //so it doesnt repeat
      listOfMoves = [];

      //queue the opposite of each move, last move first, so you can watch it turn back
      for (let notation of allMoves.reverse()){
        moveQueue.push({ notation: moves.get(notation).undo, record: false });
      }
    });
  }
}

//exact same as solve but does it all at once
function reset(){
  let resetButtons = document.getElementsByClassName("reset-btn");

  for (let i = 0; i < resetButtons.length; i++){
    resetButtons[i].addEventListener("click", function() {
      this.classList.toggle("active");

      //finish the turn thats halfway, and forget moves that havent started
      if (turning){
        finishTurn();
      }
      //Solve moves that havent happened yet (they were already taken off listOfMoves)
      let notDone = moveQueue.filter(function(item){
        return !item.record;
      });
      moveQueue = [];

      //Solve was partway through - do the rest of its moves right away
      for (let item of notDone){
        doMove(item.notation);
      }

      //last move first
      for (let notation of listOfMoves.slice().reverse()){
        undoMove(notation);
      }

      //so it doesnt repeat
      listOfMoves = [];
    });
  }
}
