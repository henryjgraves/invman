import axios from "axios";

const endpointBase = "http://localhost:3004/";

class DatabaseAPI {

    static uploadFileDialogue = async (endpoint) => {
        return new Promise((res, rej) => {
            const fileInput = document.createElement("input");
            fileInput.type = "file";
            fileInput.accept = "*";
            console.log("file opening!")
            fileInput.onchange = async (e) => {
                const file = e.target.files[0];
                const formData = new FormData();
                formData.append("file", file);

                await axios
                    .post(endpointBase + endpoint, formData, {})
                    .then((response) => {
                        res(response.data);
                    })
                    .catch((error) => {
                        rej(error);
                    });
            };
            fileInput.click();
        });
    };

    static editItem = async (item, id) => {
        const request = {
            item,
            id,
        }
        return await axios.post(`${endpointBase}items/${id}/edit`, request, {
            headers: {
                "Content-Type": "application/json",
            },
        });
    }

    static get = async (endpoint) => {
        return await axios.get(endpointBase + endpoint);
    };


    static getItem = async (id) => {
        return await axios.get(`${endpointBase}items/${id}`);
    };

    static getAllItems = async (searchTerm, quantity = 0) => {
        if (searchTerm) {
            const request = {
                searchTerm,
                quantity
            };
            if (quantity) {
                return await axios.post(`${endpointBase}items/filter/quantity`, request, {
                    headers: {
                        "Content-Type": "application/json",
                    },
                });
            }
            return await axios.post(`${endpointBase}items/filter`, request, {
                headers: {
                    "Content-Type": "application/json",
                },
            });
        }
        return await axios.get(`${endpointBase}items/`);
    };

    static getQuantityOfItems = async (searchTerm, quantity) => {
        // if (searchTerm && quantity) {
        const request = {
            searchTerm,
            quantity
        };
        return await axios.post(`${endpointBase}items/filter/quantity`, request, {
            headers: {
                "Content-Type": "application/json",
            },
        });
    }

    static addNewItemField = async (itemField) => {
        return await axios.post(`${endpointBase}field/add`, itemField, {
            headers: {
                "Content-Type": "application/json",
            },
        });
    };

    static addNewItem = async (item) => {
        // console.log(item);
        return await axios.post(`${endpointBase}items/add`, item, {
            headers: {
                "Content-Type": "application/json"
            }
        })
    }

    static getConfig = async () => {
        return await axios.get(`${endpointBase}config`);
    };

    static getNewId = async () => {
        return await axios.get(`${endpointBase}newid`)
    }

    static normalizeDatabase = async () => {
        return await axios.get(`${endpointBase}normalize`)
    }
}


export default DatabaseAPI
export { DatabaseAPI }