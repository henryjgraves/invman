import { useParams } from "react-router-dom"
import { useState, useEffect, useMemo } from 'react'
import Navigator from '@/components/Navigator'
import ServerAPI from '@/api'
import { createArray } from "@/utils/index"

type ViewMode = 'history' | 'current'

const ItemHistoryView = () => {
    const { id } = useParams();
    const [history, setHistory] = useState<any[]>([]);
    const [selectedItemIndex, setSelectedItemIndex] = useState<number>(0);
    const [currentItem, setCurrentItem] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeView, setActiveView] = useState<ViewMode>('history'); // State to manage the view toggle

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            try {
                // Fetch History
                const historyRes = await ServerAPI.getItemHistory(id);
                setHistory(historyRes.data);
                
                // Fetch Current Item State
                const currentItemRes = await ServerAPI.getItem(id);
                setCurrentItem(currentItemRes.data);

                // Set initial selection to the last history item if history is available
                if (historyRes.data && historyRes.data.length > 0) {
                    setSelectedItemIndex(historyRes.data.length - 1);
                }
            } catch (error) {
                console.error("Error retrieving item data: ", error);
            } finally {
                setLoading(false);
            }
        }
        init();
    }, [ServerAPI, id]);

    // Handler for selecting a history item
    const handleHistoryItemClick = (index: number) => {
        setSelectedItemIndex(index);
        setActiveView('history'); // Ensure we are viewing history details
    };

    // Handler for switching the active view (History list vs Current State)
    const handleViewToggle = (view: ViewMode) => {
        setActiveView(view);
        // Reset selection if switching to current view, or if history is empty
        if (view === 'current' && history.length > 0) {
            // Keep the last selected history item visible in the list, but the right panel will show current state
        } else if (view === 'history' && history.length > 0) {
            // Re-select the last item if we switch back to history
            setSelectedItemIndex(history.length - 1);
        }
    };

    // Determine the currently selected history item for display
    const selectedHistoryItem = history[selectedItemIndex];

    // Determine which data object to display in the right panel details view
    const displayDetailsItem = useMemo(() => {
        if (activeView === 'history' && selectedHistoryItem) {
            return selectedHistoryItem;
        }
        if (activeView === 'current' && currentItem) {
            return currentItem;
        }
        return null;
    }, [activeView, selectedHistoryItem, currentItem]);


    if (loading) {
        return (
            <>
                <Navigator />
                <div className="container mx-auto p-6 mt-8">
                    <h1 className="text-3xl font-bold mb-6">Loading Item History...</h1>
                </div>
            </>
        );
    }

    return (
        <>
            <Navigator />
            <div className="container mx-auto p-6 mt-8">
                <h1 className="text-3xl font-bold mb-6">Item History: {id}</h1>

                {/* Original Creation Date */}
                <div className="mb-8 p-4 bg-blue-50 border-l-4 border-blue-500 text-blue-800 rounded-md">
                    <p className="font-semibold">Originally created on:</p>
                    <p>{history.length ? new Date(history[0]?.snapshot.createdAt).toLocaleDateString() : 'N/A'}</p>
                </div>

                {history.length === 0 && !currentItem ? (
                    <div className="text-center p-10 bg-gray-50 rounded-lg">
                        <p className="text-gray-600">No history records or current state found for this item.</p>
                    </div>
                ) : (
                    <div className="flex gap-8">
                        {/* Left Panel: Selector/List */}
                        <div className="w-1/3">
                            <h2 className="text-xl font-semibold mb-4 border-b pb-2">Item View</h2>
                            
                            {/* View Toggle Buttons */}
                            <div className="flex mb-4 border-b border-gray-200">
                                <button
                                    onClick={() => handleViewToggle('history')}
                                    className={`px-4 py-2 text-lg font-medium transition duration-150 ${
                                        activeView === 'history'
                                            ? 'border-b-2 border-blue-600 text-blue-600'
                                            : 'text-gray-500 hover:text-gray-700'
                                    }`}
                                >
                                    History Events
                                </button>
                                <button
                                    onClick={() => handleViewToggle('current')}
                                    className={`px-4 py-2 text-lg font-medium transition duration-150 ${
                                        activeView === 'current'
                                            ? 'border-b-2 border-green-600 text-green-600'
                                            : 'text-gray-500 hover:text-gray-700'
                                    }`}
                                >
                                    Current Item State
                                </button>
                            </div>

                            {/* Content based on active view */}
                            {activeView === 'history' && (
                                <div className="space-y-3">
                                    {history.map((item, index) => (
                                        <div
                                            key={index}
                                            className={`p-4 border rounded-lg cursor-pointer transition duration-150 ease-in-out ${
                                                selectedItemIndex === index
                                                    ? 'bg-blue-100 border-blue-400 shadow-md'
                                                    : 'bg-white hover:bg-gray-50 border-gray-200'
                                            }`}
                                            onClick={() => handleHistoryItemClick(index)}
                                        >
                                            <p className="font-bold text-gray-800">{item.snapshot.name || 'No Name'}</p>
                                            <p className="text-sm text-gray-500 mt-1">
                                                Edited on: {new Date(item.editDate).toLocaleString()}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeView === 'current' && (
                                <div className="p-4 border rounded-lg bg-green-50 border-green-200">
                                    <h3 className="text-lg font-semibold text-green-800 mb-2">Current Item Summary</h3>
                                    <p className="text-sm text-gray-600">Last Updated: {new Date(currentItem?.updatedAt || new Date()).toLocaleString()}</p>
                                    <div className="mt-3 space-y-1">
                                        {createArray(currentItem?.fields).slice(0, 3).map((field) => (
                                            <div key={field.key} className="flex justify-between text-sm">
                                                <span className="text-gray-700">{field.key}:</span>
                                                <span className="font-medium text-gray-900">{field.val}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Right Panel: Details View */}
                        <div className="w-2/3">
                            {/* Conditional Details Display */}
                            {displayDetailsItem ? (
                                <div className="bg-white p-6 border rounded-xl shadow-lg">
                                    {activeView === 'history' ? (
                                        <>
                                            <h2 className="text-2xl font-bold mb-4 text-gray-800">
                                                Details for: {selectedHistoryItem?.snapshot.name || 'Unknown Item'}
                                            </h2>
                                            <p className="text-sm text-gray-500 mb-6 border-b pb-3">
                                                Edit Date: {new Date(selectedHistoryItem?.editDate).toLocaleString()}
                                            </p>
                                            <div className="space-y-4">
                                                <h3 className="text-xl font-semibold text-gray-700">Fields Changed:</h3>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                                                    {createArray(selectedHistoryItem?.snapshot.fields).map((field) => (
                                                        <div key={field.key} className="p-3 border rounded-md bg-gray-50">
                                                            <div className="text-sm font-medium text-gray-600">{field.key}</div>
                                                            <div className="text-base font-semibold text-gray-900 mt-1">{field.val}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        // Displaying Current Item Details
                                        <>
                                            <h2 className="text-2xl font-bold mb-4 text-green-800">
                                                Current Item State
                                            </h2>
                                            <p className="text-sm text-gray-500 mb-6 border-b pb-3">
                                                Last Updated: {new Date(currentItem?.updatedAt || new Date()).toLocaleString()}
                                            </p>
                                            <div className="space-y-4">
                                                <h3 className="text-xl font-semibold text-gray-700">Fields:</h3>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                                                    {createArray(currentItem?.fields).map((field) => (
                                                        <div key={field.key} className="p-3 border rounded-md bg-gray-50">
                                                            <div className="text-sm font-medium text-gray-600">{field.key}</div>
                                                            <div className="text-base font-semibold text-gray-900 mt-1">{field.val}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ) : (
                                <div className="bg-white p-6 border rounded-xl shadow-lg text-gray-500">
                                    Select an item or view to see details here.
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}

export default ItemHistoryView
