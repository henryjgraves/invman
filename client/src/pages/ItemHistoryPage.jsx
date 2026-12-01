// take in an item,
// show its history

// depends on a "history" entry in each item

// need a way to store history of an item
// any time an item is changed in any way (new field, remove field, change field)
// copy current state of item, add it as an object to "history":[] array within that item
// update the item to new state
// history of the item before the change has been recorded.

//
import { useEffect, useContext, useState } from "react";
import { useParams } from "react-router-dom";
import InventoryContext from "../context/InventoryContext";
import Navigator from "../components/Navigator";
import Modal from "../components/Modal";
import { createArray } from "../utility/util";
import Card from "../components/Card";

const ItemHistoryPage = (itemID) => {
    const itemParam = useParams();
    const { item, fetchItem } = useContext(InventoryContext)
    const [ historyModalShowing, setHistoryModalShowing] = useState(false)
    const [ historyEditDate, setHistoryEditDate ] = useState("")

    useEffect(() => {
        fetchItem(itemParam.id);
    }, [fetchItem, itemParam]);

    let index = 0;
    const renderGrid = () => {
        if (!item.history) return <div>No history found!</div>
        return item.history.map((item) => {
            return (
                <div onClick={() => { renderItemModal(item.editDate) }} key={index++} className="w-4/5 mx-auto mt-10 border rounded-xl p-3 hover:cursor-pointer">
                    <div>
                        <p>{item.name}</p>
                        <div className="mt-4">
                            <p className="font-bold">Edit Date: {item.editDate}</p>
                        </div>
                    </div>
                </div>
            );
        });
    };

    const renderItemModal = (editDate) => {
        setHistoryModalShowing(!historyModalShowing)
        setHistoryEditDate(editDate);
    }

    const renderItem = (editDate) => {
        let itemToRender;
        for (let i = 0; i < item.history.length; i++) {
            if (item.history[i].editDate === editDate) {
                itemToRender = item.history[i];
            }
        }
        if (itemToRender) {
            let index = 0;
            return createArray(itemToRender).map(item => {
                let generalClasses =
                    "p-2 w-4/6 flex hover:cursor-pointer hover:bg-gray-200";
                let bgClass = generalClasses;
                index % 2 == 0
                ? (bgClass = generalClasses)
                : (bgClass = `${generalClasses} bg-gray-100`);
                return (
                    <center>
                    <div key={index++} className={bgClass}>
                        <div className="flex-row">{item.key}</div>
                        <div className="flex-row flex-1">
                            <div className="float-right p-1">{item.val}</div>
                        </div>
                    </div>
                    </center>
                )
            });
        }
    }


    return (
        <div>
            <Navigator />
            { historyModalShowing ? <Modal onClick={() => setHistoryModalShowing(false)} >
                {renderItem(historyEditDate)}
            </Modal> : <></>}
            {renderGrid()}
        </div>
    );
}

export default ItemHistoryPage