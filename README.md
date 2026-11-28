# Rubik's Cube Simulator

My CS30 major project: a 3D Rubik's Cube you can scramble and solve in your browser, built with JavaScript and [p5.js](https://p5js.org).

**Play it:** https://2504144.github.io/cs30-major-project/

## Features

- A full 3 x 3 x 3 cube stored as a 3D array of 27 little cubes
- Smooth turning animation for every move, with a queue so fast key presses line up
- The cube stays still and the camera moves: drag to rotate around it (zoom is locked so the cube always fits)
- Start screen where the camera circles the cube by itself
- Change which key does which move from the sidebar
- Notation guide built into the sidebar
- **Solve** turns every move back one at a time so you can watch
- **Reset** puts the cube back instantly

## Controls

| Move | Key | Other way |
| --- | --- | --- |
| Right face | `r` | `R` |
| Left face | `l` | `L` |
| Up (top) face | `u` | `U` |
| Down (bottom) face | `d` | `D` |
| Front face | `f` | `F` |
| Back face | `b` | `B` |

Lowercase turns the face clockwise, capital turns it counter clockwise (like `r` and `r'` in [Rubik's notation](https://jperm.net/3x3/moves)). Keys can be changed under **Controls** in the sidebar.

## Files

- `index.html` - page layout and sidebar
- `sketch.js` - the cube, moves, animation and buttons
- `style.css` - styling for the page and sidebar
- `proposal.md`, `beta-testing.md`, `reflection.md` - project write-ups

## Made by

Khoi Tran
