import fs from "fs";
import { databaseFilePath } from './Constants.js'
import normalize from '../normalize.js'
import excelToJson from 'convert-excel-to-json'
import { parseCSV, parseXLSX } from './Parser.js'
import { hash } from 'hash-it'

const readDatabase = () => {
    return new Promise((resolve, reject) => {
        // update items in db with data object
        try {
            fs.readFile(databaseFilePath, "utf8", (error, data) => {
                if (error) {
                    console.error("error reading database:", e)
                    return reject(false);
                }
                let database = null;
                try {
                    database = JSON.parse(data);
                } catch (error) {
                    console.error("error: ", error)
                }
                resolve(database); // return database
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
            console.log("database written successfully");
            return resolve(true);
        })
    });
}

const readImportedJson = (filePath) => {
    return new Promise((resolve, reject) => {
        fs.readFile(filePath, "utf8", (err, data) => {
            resolve(JSON.parse(data));
        })
    });
}

const generateNewItemId = async () => {
    const database = await readDatabase();
    let items = database.items;
    return items[items.length - 1].id + 1;
}

const handleImport = async (req, res) => {
    console.log("server: inventory import endpoint hit");

    if (!req.file) {
        console.error("No file uploaded");
        return res.status(400).json({ message: "No file uploaded" });
    } else {
        console.log("File uploaded successfully:", req.file.path);
    }

    // parse the file
    const uploadedFile = req.file.path;

    let importedData = await parseXLSX(uploadedFile);
    if (importedData.length >= 1) {
        // we have more than one sheet in the excel doc
        // combine or take first?
        importedData = importedData[0]
    }
    console.log(importedData);
    // return;

    let database = await readDatabase()

    for (let item of importedData) {
        database.items.push(item);
        if (!item.id) item.id = hash(item);
    }

    // write items back to database
    let success = await writeDatabase(database);

    // normalize the data after write
    await normalize(databaseFilePath);

    // delete the file after parsing
    fs.unlink(uploadedFile, (err) => {
        if (err) {
            console.error("Error deleting uploaded file:", err);
        } else {
            console.log("Uploaded file deleted successfully");
        }
    });

    return success;
}

export default handleImport;