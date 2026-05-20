// take in an item,
// show its history

// depends on a "history" entry in each item

// need a way to store history of an item
// any time an item is changed in any way (new field, remove field, change field)
// copy current state of item, add it as an object to "history":[] array within that item
// update the item to new state
// history of the item before the change has been recorded.

//

const ItemHistoryPage = () => {

    return (
        <div>
            <p>Item History</p>
        </div>
    );
}

export default ItemHistoryPage