import { useParams } from "react-router-dom"
import { useState, useEffect } from 'react'
import Navigator from '@/components/Navigator'
import ServerAPI from '@/api'
import { createArray } from "@/utils/index"

const ItemHistoryView = () => {
    const { id } = useParams();
    const [history, setHistory] = useState([])

    useEffect(() => {
        const init = async () => {
            console.log("async init use effect - item history")
            try {
                const res = await ServerAPI.getItemHistory(id);
                console.log(res)
                setHistory(res.data);
            } catch (error) {
                console.error("Error retrieving histoyr: ", error);
            }
        }
        init();
    }, [ServerAPI]);

    return (
        <>
        <Navigator />
        <div>Item History: {id}</div>
        {/* Assuming history has at least one element, all history items contain the original creation date */}
        <div>Originally created on: {history.length ? new Date(history[0]?.snapshot.createdAt).toLocaleDateString() : <></>}</div>
        {history.map((item) => {
            return (
                <>
                <div>
                    {item.snapshot.name}
                </div>
                <div>
                    edit date: {new Date(item.editDate).toLocaleDateString()}
                </div>
                <div className="pl-10">
                    {createArray(item.snapshot.fields).map((field) => {
                        return (
                            <>
                                <div>{field.key}</div>
                                <div>{field.val}</div>
                            </>
                        )
                    })}
                </div>
                </>
            )
        })}
        </>
    )
}

export default ItemHistoryView