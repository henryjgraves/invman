import Table from "./Table";
import { useState } from 'react'
import { useSort } from '../hooks/useSort'
import { GoArrowSmallUp, GoArrowSmallDown } from 'react-icons/go'

const SortableTable = (props) => {
    const { config, data } = props;
    const { sortBy, sortOrder, sortedData, setColumnToSort } = useSort(data, config);

    const updatedConfig = config.map((column) => {
        if (!column.sortValue) return column;

        return {
            ...column,
            header: () => (
                <th onClick={() => setColumnToSort(column.label)} className="cursor-pointer hover:bg-gray-100">
                    <div className="flex items-center">
                        {getIcons(column.label, sortBy, sortOrder)}
                        {column.label}
                    </div>
                </th>
            )
        }
    });

    return <Table {...props} config={updatedConfig} data={sortedData} />
}

const getIcons = (label, sortBy, sortOrder) => {
    if (label !== sortBy) {
        return <div><GoArrowSmallUp /><GoArrowSmallDown /></div>;
    }

    if (sortOrder === null) {
        return "both icons"
    } else if (sortOrder == "asc") {
        return <GoArrowSmallUp />
    } else if (sortOrder == "desc") {
        return <GoArrowSmallDown />
    }
}

export default SortableTable;