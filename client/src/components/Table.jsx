import { Fragment } from "react";
import { useNavigate } from 'react-router-dom'
import { FiCopy } from 'react-icons/fi'

const Table = ({ data, config, keyFn, edit }) => {
    if (edit) {
        console.log("editing")
    }
    const navigate = useNavigate();

    const renderedHeaders = config.map((column, index) => {
        if (column.header) {
            return <Fragment key={column.label || index}>{column.header()}</Fragment>;
        }

        return (
            <th key={column.label || index} className="p-3">
                <p className="flex">{column.label}</p>
            </th>
        );
    });

    const renderedRows = data.map((rowData) => {

        let navigationClasses = "";
        if (rowData.link) navigationClasses = "hover:bg-gray-200 hover:cursor-pointer"

        const handleNavigation = () => {
            if (rowData.link != null) {
                navigate(rowData.link);
            }
        }

        const renderedCells = config.map((col, index) => {
            return (
                <td key={col.label || index} className="p-3 pt-5 pb-5 m-10">
                    {col.render(rowData)}
                </td>
            );
        });

        return (
            <tr onClick={handleNavigation} key={keyFn(rowData)} className={`border-b-1 ${navigationClasses}`}>
                {renderedCells}
            </tr>

        );
    });

    return (
        <>
            <table className="table-auto border-spacing-2">
                <thead >
                    <tr className="border-b-2">
                        {renderedHeaders}
                    </tr>
                </thead>
                <tbody>
                    {renderedRows}
                </tbody>
            </table>
        </>
    );

}

export default Table;