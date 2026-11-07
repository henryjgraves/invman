
const databaseFilePath = "../database/db.json"
const configFilePath = "./config.json"

const transformationMap = {
    "fixedAssetTag": ["Fixed Asset Num.", "Fixed Asset Tag"],
    "macAddress": ["MAC Address", "MACAddress"]
}

module.exports = {
    databaseFilePath,
    configFilePath,
    transformationMap
}
