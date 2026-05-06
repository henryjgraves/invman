const capitalize = (string) => {
    if (!string) return "";

    string = string.split("");
    string[0] = string[0].toUpperCase();

    return string.join("");
};

const decapitalize = (string) => {
    if (!string) return "";

    string = string.split("");
    string[0] = string[0].toLowerCase();

    return string.join("");
};

const createArray = (object) => {
    let array = [];
    for (const [key, val] of Object.entries(object)) {
        array.push({ key, val });
    }

    return array;
};

const parseCSV = (file) => {
    return new Promise((resolve, reject) => {
        fs.readFile(file, "utf8", (err, data) => {
            if (err) {
                reject(err);
                return;
            }
            const rows = data.split("\n").filter((row) => row.trim() !== "");
            const headers = rows[0].split(",");
            const parsedData = rows.slice(1).map((row) => {
                const values = row.split(",");
                const obj = {};
                headers.forEach((header, index) => {
                    obj[header] = values[index];
                });
                return obj;
            });
            resolve(parsedData);
        });
    });
};

const addSpaces = (string) => {
    const insertSpace = (array, index) => {
        if (index > array.length) return;

        // inserts a space character behind the given index of an array
        let firstArray = [];
        for (let i = 0; i < index; i++) {
            firstArray.push(array[i]);
        }
        firstArray.push(" ");
        let secondArray = [];
        for (let i = index; i < array.length - 1; i++) {
            secondArray.push(array[i]);
        }

        return firstArray + secondArray;
    };
    string = string.split("");
    for (let i = 0; i < string.length; i++) {
        let asciiValue = string[i].charCodeAt();
        // console.log(string[i].charCodeAt());
        if (asciiValue > 100 && asciiValue < 133) {
            // console.log(asciiValue);
            // insert a space behind current location in string
            string = insertSpace(string, i);
        }
    }
    // console.log(string);
    // check if we are at a capital,
    // if so,
};

const wait = (ms) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            resolve(ms);
        }, ms);
    });
};

export { capitalize, decapitalize, createArray, parseCSV, addSpaces, wait };
