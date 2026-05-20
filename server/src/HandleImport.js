import fs from "fs";
import { databaseFilePath } from './Constants.js'
import excelToJson from 'convert-excel-to-json'
import { parseCSV, parseXLSX } from './Parser.js'
import { hash } from 'hash-it'
import { readDatabase, writeDatabase, normalize } from './util/DatabaseUtility.js'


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
    }

    // normalize the data after write
    let normalizedDatabase = await normalize(database);

    // let transformedNormalizedDatabase = await applyTransformationLayer(normalizedDatabse);

    // write items back to database
    for (let item of normalizedDatabase.items) {
        if (!item.id) item["id"] = hash(item);
    }

    let success = await writeDatabase(normalizedDatabase);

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