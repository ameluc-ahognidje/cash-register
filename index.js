
const cash = document.querySelector("#cash");
const purchase = document.querySelector("#purchase-btn");
const display = document.querySelector("#change-due");
let price;

let usedChange = [];
let cid = [
    [ "PENNY", 1.01] ,
    [ "NICKEL", 2.05] ,
    [ "DIME", 3.1] ,
    [ "QUARTER", 4.25] ,
    [ "ONE", 90] ,
    [ "FIVE", 55] ,
    [ "TEN", 20] ,
    [ "TWENTY", 60] ,
    [ "ONE HUNDRED", 100 ]
];

const statusMsgs = [
    "No change due - customer paid with exact cash",
    "Status: INSUFFICIENT FUNDS",
    "Status: CLOSED",
    "Status: OPEN"
];

const changeBase = {
    "PENNY": 0.01,
    "NICKEL": 0.05,
    "DIME": 0.1,
    "QUARTER": 0.25,
    "ONE": 1,
    "FIVE": 5,
    "TEN": 10,
    "TWENTY": 20,
    "ONE HUNDRED": 100
};

function tableTotal(table) {
    return table.flat().reduce((accumulator, current) => {
        if (typeof current === "number") {
            return accumulator + current;
        } else {
            return accumulator;
        }
    }, 0);
}

function tableOfChange(table, change) {
    let changeDueTable = [];
    for (let row of table) {
        const denomination = row[0];
        const amount = row[1];
        if (amount > 0 && changeBase[denomination] <= change) {
            changeDueTable.push([denomination, amount]);
        }
    }

    return changeDueTable;
};

function newCid(amount, table) {
    return cid = cid.map((row) => {
        if (row[0] === table[0]) {
            return [row[0], Number((row[1] - amount).toFixed(2))];
        } else {
            return row;
        }
    });
}

function dueCountTable(table, change) {
    let maxDenominationDue = table[table.length - 1][0];
    let maxCountDue;
    const dueCount1 = Math.floor(change / changeBase[maxDenominationDue]);
    const dueCount2 = Math.floor(table[table.length - 1][1] / changeBase[maxDenominationDue]);
    if (dueCount1  <= dueCount2) {
        maxCountDue = dueCount1
    } else {
        maxCountDue = dueCount2
    }

    return [maxDenominationDue, maxCountDue];
}

function changeCountOk() {
    let cashEntry = Number(cash.value);
    let changeDue = Number((cashEntry - price).toFixed(2));
    let changeDueTable = tableOfChange(cid, changeDue);
    let totalChangeDueTable = tableTotal(changeDueTable);

    return totalChangeDueTable;
}

function changeCountIndividualOk(change) {
    let dueTable = tableOfChange(cid, change);
    while (change > 0 && dueTable.length > 1) {
        dueTable = tableOfChange(cid, change);
        let maxTableDue = dueCountTable(dueTable, change);
        let maxAmountDue = Number((changeBase[maxTableDue[0]] * maxTableDue[1]).toFixed(2));
        change = Number((change - maxAmountDue).toFixed(2));
    };

    return change == 0;
}

function changeTable(table, change) {
    let changeDueTable = tableOfChange(table, change);
    let maxTableDue = dueCountTable(changeDueTable, change);
    let maxAmountDue = Number((changeBase[maxTableDue[0]] * maxTableDue[1]).toFixed(2));
    usedChange.push([maxTableDue[0], maxAmountDue]);
    newCid(maxAmountDue, maxTableDue);
    let reminder = Number((change - maxAmountDue).toFixed(2));

    return reminder;
}

function changeOperation(amount) {
    let reminder = changeTable(cid, amount);
    while (reminder > 0) {
        reminder = changeTable(cid, reminder);
    }
}

function toDisplay(cashDue) {
    if (cashDue < price) {
        alert("Customer does not have enough money to purchase the item");
    } else if (cashDue == price) {
        display.innerHTML = `${statusMsgs[0]}`;
    } else if (cashDue > price) {
        if (totalChangeDueTable && cidTotal > changeDue) {
            if (changeCountIndividualOk(changeDue)) {
                changeOperation(changeDue);
                let displayChange = "";
                for (let row of usedChange) {
                    displayChange += row[0] + ": $" + row[1] + "<br/>"
                }
                display.innerHTML = `${statusMsgs[3]}<br/>${displayChange}`;
            } else {
                display.innerHTML = `${statusMsgs[1]}`;
            }
        } else if (totalChangeDueTable && cidTotal == changeDue) {
            changeOperation(changeDue);
            let displayChange = "";
            for (let row of usedChange) {
                displayChange += row[0] + ": $" + row[1] + "<br/>"
            }
            display.innerHTML = `${statusMsgs[2]}<br/>${displayChange}`;
        } else if (cidTotal < changeDue || changeDue > totalChangeDueTable) {
            display.innerHTML = `${statusMsgs[1]}`;
        }
    }
}

function main() {
    let cashEntry = Number(cash.value);
    let changeDue = Number((cashEntry - price).toFixed(2));
    let cidTotal = Number(tableTotal(cid).toFixed(2));
    let totalChangeDueTable = changeCountOk();

    display.innerHTML = "";
    usedChange = [];

    toDisplay(cashEntry);
}

purchase.addEventListener("click", main);
