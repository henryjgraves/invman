import fs from "fs";

const decapitalize = (string) => {
    if (!string) return "";

    string = string.split("");
    string[0] = string[0].toLowerCase();

    return string.join("");
};

const capitalize = (string) => {
    if (!string) return "";

    string = string.split("");
    string[0] = string[0].toUpperCase();

    return string.join("");
};

// assumes a string
// this function is designed specifically
// to clean the keys of data exported from
// FreshService
const cleanKey = (key) => {
    // if (!key.includes(" ")) return;

    let cleanKey = decapitalize(key);

    cleanKey = cleanKey.split("(").join("");
    cleanKey = cleanKey.split(")").join("");

    // capitalize every word but the first one
    cleanKey = cleanKey.split("");
    for (let i = 0; i < cleanKey.length; i++) {
        if (cleanKey[i] === " " && cleanKey[i + 1] !== null) {
            if (cleanKey[i + 1] === "-") continue;

            cleanKey[i + 1] = capitalize(cleanKey[i + 1]);
        }
    }
    cleanKey = cleanKey.join("");

    cleanKey = cleanKey.split("-").join("");
    cleanKey = cleanKey.split(" ").join("");
    return cleanKey;
};

const cleanValue = (value) => {
    let cleanValue = value;

    return cleanValue;
};

const normalize = (databasePath) => {
    return new Promise((res, rej) => {
        let data = {};
        fs.readFile(databasePath, "utf8", (err, data) => {
            let database = JSON.parse(data);
            const { users, items } = database;

            let itemId = 0;
            for (let item of items) {
                itemId++;

                for (let key in item) {
                    if (item[key] === '""') {
                        item[key] = "";
                    }
                    item[key] = cleanValue(item[key]);

                    // item.fixedAssetTag = "";
                    if (item.id === '') {
                        item.id = itemId;
                    }
                    let cleanedKey = cleanKey(key.toString());
                    item[cleanedKey] = item[key];
                    delete item[key];
                }
                for (let key in item) {
                    if (key === "undefined") {
                        delete item[key];
                    }
                    if (key.includes("test")) {
                        delete item[key];
                    }
                }
            }

            // console.log(database);
            // update the db
            fs.writeFile("./db.json", JSON.stringify(database, null, 2), "utf8", () => {
                console.log("file written successfully");
                res("file written successfully")
            });
        });
    });

};

export default normalize;
