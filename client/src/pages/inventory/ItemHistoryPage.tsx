import { useEffect, useContext, useState } from 'react';
import { useParams } from 'react-router-dom';
import InventoryContext from '@/context/InventoryContext';
import Navigator from '@/components/Navigator';
import Modal from '@/components/Modal';
import { createArray } from '@/utils/index';
import Card from '@/components/Card';
import ServerAPI from '@/api';
// Assuming ServerAPI is available or needs to be imported from a service layer

const ItemHistoryPage = (itemID) => {
  const itemParam = useParams();
  const { item, fetchItem } = useContext(InventoryContext);

  // State to hold the fetched history items
  const [historyItems, setHistoryItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Effect to fetch item history when itemParam.id changes
  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        // Use the specified server API call
        const historyResponse = await ServerAPI.getItemHistory(itemParam.id);
        
        // Extract the history list from the nested structure: data.snapshot.fields
        const rawFields = historyResponse?.data?.snapshot?.fields;
        
        if (rawFields) {
          // Use createArray on the fields object to get the mappable list
          const history = createArray(rawFields);
          setHistoryItems(history);
        } else {
          setHistoryItems([]);
        }
      } catch (error) {
        console.error('Failed to fetch item history:', error);
        setHistoryItems([]); // Clear history on failure
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [itemParam.id]);

  // Handler to display item details in a modal
  const handleViewHistory = (historyItem: any) => {
    // In a real application, this would set state to open the modal
    // and pass the item object or necessary data.
    console.log('Viewing history item:', historyItem);
    // Placeholder for modal opening logic
  };

  // Function to render the item details in the modal (replaces renderItem)
  const renderItemDetails = (itemToRender: any) => {
    if (!itemToRender) return null;

    let index = 0;
    return createArray(itemToRender).map((item) => {
      let generalClasses =
        'p-2 w-4/6 flex hover:cursor-pointer hover:bg-gray-200';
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
      );
    });
  };

  // Main rendering logic
  return (
    <div>
      <Navigator />
      {/* Modal usage is simplified/commented out as per refactoring goal, 
         but kept structure for potential future use */}
      {/* {historyModalShowing && (
        <Modal onClick={() => setHistoryModalShowing(false)}>
          {renderItemDetails(itemToRender)}
        </Modal>
      )} */}

      {/* Displaying the list of history items */}
      {loading ? (
        <div>Loading item history...</div>
      ) : historyItems.length === 0 ? (
        <div>No history found for this item.</div>
      ) : (
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Item History</h2>
          {Array.isArray(historyItems) ? (
            historyItems.map((item, index) => (
              <div
                key={index}
                className="w-full mx-auto mt-4 border rounded-xl p-3 hover:cursor-pointer flex justify-between items-center"
                onClick={() => handleViewHistory(item)}
              >
                <div className="cursor-pointer">
                  <p className="font-semibold">{item.name || 'No Name'}</p>
                  <p className="text-sm text-gray-500">
                    Edited on: {new Date(item.editDate).toLocaleString()}
                  </p>
                </div>
                <button
                  className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-700"
                  onClick={(e) => {
                    e.stopPropagation(); // Prevent triggering the parent div click
                    handleViewHistory(item);
                  }}
                >
                  View Details
                </button>
              </div>
            ))
          ) : (
            <div className="text-red-500">
              Error: History data received was not in the expected array format.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ItemHistoryPage;
