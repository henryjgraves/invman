// modal that pops up to add an item
import { useState } from 'react';
import Button from '@/components/Button';

const ItemAdd = ({ control }) => {
  const [itemFields, setItemFields] = useState(Array<React.JSX.Element>);

  const generateInputField = () => {
    const newField = (
      <div className="flex flex-col mt-5">
        <input
          className="mt-1 p-2 border mr-50"
          placeholder={'Field Name (e.g. Serial Tag)'}
        />
        <input className="mt-1 p-2 border mr-50" placeholder={'Value'} />
      </div>
    );
    const newItemFields = [...itemFields, newField];
    setItemFields(newItemFields);
  };

  const renderNewItemFields = () => {
    return itemFields.map((itemField) => {
      return itemField;
    });
  };

  return (
    <>
      <form id="AddItemForm" className="" onSubmit={(e) => e.preventDefault()}>
        <div>Add Item Form</div>
        <Button onClick={() => generateInputField()}>New Field + </Button>
        <div className="flex flex-col pb-10">
          <label className="mt-5">Item Name</label>
          <input className="mt-1 p-2 border mr-50" value={'input'} />
          {renderNewItemFields()}
        </div>
        <div className="flex gap-10">
          <Button onClick={() => control(false)}>Add Item</Button>
          <Button onClick={() => control(false)}>Cancel</Button>
        </div>
      </form>
    </>
  );
};

export default ItemAdd;
