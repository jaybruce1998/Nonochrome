function solve(clues, width, height) {
    const colHints = clues[0];
    const rowHints = clues[1];

    function generate(hints, hintDex, row, rowDex, lineLength) {
        let l = [];
        if (hintDex >= hints.length) return [row.slice()];
        let block = hints[hintDex];
        for (let start = rowDex; start + block <= lineLength; start++) {
            let newRow = row.slice();
            for (let i = start; i < start + block; i++) newRow[i] = 1;
            if (start + block < lineLength) newRow[start + block] = -1;
            l = l.concat(generate(hints, hintDex + 1, newRow, start + block + 1, lineLength));
        }
        return l;
    }

    function generateWrapper(hints, lineLength) {
        if (hints.length === 0) return [Array(lineLength).fill(-1)];
        return generate(hints, 0, Array(lineLength).fill(-1), 0, lineLength);
    }

    function simplify(r, possible) {
        possible = possible.filter(p => p.every((val,i)=>r[i]===0||r[i]===val));
        let merged = possible[0].slice();
        for (let p of possible) {
            for (let i = 0; i < merged.length; i++) {
                if (merged[i] !== p[i]) merged[i] = 0;
            }
        }
        return [merged, possible];
    }

    function simplifyRow(grid, i, perms) {
        let r = grid[i].slice();
        let [newRow,newPerms] = simplify(r, perms);
        let done = true;
        for (let j = 0; j < width; j++) {
            if (newRow[j]===0) done=false;
            grid[i][j] = newRow[j];
        }
        return [done,newPerms];
    }

    function simplifyColumn(grid,j,perms){
        let r = [];
        for(let i=0;i<height;i++) r.push(grid[i][j]);
        let [newCol,newPerms] = simplify(r, perms);
        let done=true;
        for(let i=0;i<height;i++){
            if(newCol[i]===0) done=false;
            grid[i][j]=newCol[i];
        }
        return [done,newPerms];
    }

    let grid = Array.from({length:height},()=>Array(width).fill(0));
    let colDone=Array(width).fill(false);
    let rowDone=Array(height).fill(false);

    let colPerms = colHints.map(h=>generateWrapper(h,height));
    let rowPerms = rowHints.map(h=>generateWrapper(h,width));

    let working=true;
    while(working){
        working=false;
        for(let j=0;j<width;j++){
            if(!colDone[j]){
                let [done,perms]=simplifyColumn(grid,j,colPerms[j]);
                colDone[j]=done;
                colPerms[j]=perms;
                working=true;
            }
        }
        for(let i=0;i<height;i++){
            if(!rowDone[i]){
                let [done,perms]=simplifyRow(grid,i,rowPerms[i]);
                rowDone[i]=done;
                rowPerms[i]=perms;
                working=true;
            }
        }
    }

    for(let i=0;i<height;i++){
        for(let j=0;j<width;j++){
            if(grid[i][j]===-1) grid[i][j]=0;
        }
    }
    return grid;
}

function getClues(s){
    return [...document.getElementById(s).getElementsByClassName("task-group")]
        .map(e=>[...e.getElementsByTagName("div")].map(e=>e.innerHTML).filter(e=>e).map(e=>+e));
}

function autoSolve(){
    const colClues = getClues("taskLeft");
    const rowClues = getClues("taskTop");
    const clickGrid = [...document.getElementsByClassName("nonograms-cell-back")[0].getElementsByClassName("row")].map(e=>e.getElementsByTagName("div"));
    const solvedGrid = solve([colClues, rowClues], colClues.length, rowClues.length);

    let gridString="";
    for(let i=0;i<solvedGrid.length;i++){
        for(let j=0;j<solvedGrid[i].length;j++){
            const cell=clickGrid[j][i];
            if(solvedGrid[i][j]===1) cell.className="cell selectable cell-on";
            else cell.className="cell selectable cell-x icon-cancel";
            gridString+=solvedGrid[j][i]==0?'n':'y';
        }
    }
    Game.serializeSolution=()=>gridString;
}

autoSolve();
