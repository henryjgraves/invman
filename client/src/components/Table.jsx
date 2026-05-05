import { Fragment } from "react";
import { useNavigate } from 'react-router-dom'
import { FiCopy } from 'react-icons/fi'

const Table = ({ data, config, keyFn }) => {

    const navigate = useNavigate();

    const renderedHeaders = config.map((column) => {
        if (column.header) {
            return <Fragment key={column.label}>{column.header()}</Fragment>;
        }

        return (
            <th key={column.label} className="p-3">
                {column.label}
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

        const renderedCells = config.map((col) => {
            return (
                <td key={col.label} className="p-3 pt-5 pb-5 m-10">
                    {col.render(rowData)}
                </td>
            );
        });

        return (
            <tr onClick={handleNavigation} key={keyFn(rowData)} className={`border-b-1 ${navigationClasses}`}>
                {renderedCells}
                {
                    !rowData.link ?
                        <div className="pt-6 mr-4">
                            <FiCopy className="pt-6 mr-4" onClick={() => { console.log("clicked") }} className="text-lg hover:cursor-pointer hover:text-2xl" />
                        </div>
                        :
                        <></>
                }
            </tr>

        );
    });

    return (
        <>
            <table className="table-auto border-spacing-2">
                <thead>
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