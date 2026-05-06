import fs from 'fs'
import { databaseFilePath } from '../Constants.js';

const readDatabase = () => {
    return new Promise((resolve, reject) => {
        // update items in db with data object
        try {
            fs.readFile(databaseFilePath, "utf8", (error, data) => {
                const database = JSON.parse(data);
                return resolve(database); // return database
            });
        } catch (e) {
            console.error(e);
            reject(e);
        }
    });
}

const writeDatabase = (data) => {
    return new Promise((resolve, reject) => {
        fs.writeFile(databaseFilePath, JSON.stringify(data, null, 2), "utf8", (e) => {
            if (e) {
                console.error("error writing file:", e)
                return reject(false);
            }
            console.log("file written successfully");
            return resolve(true);
        })
    });
}

export { writeDatabase, readDatabase }