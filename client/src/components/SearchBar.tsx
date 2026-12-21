import { useState } from 'react';
import { useInventory } from '@/hooks/inventory';

interface ControlObject {
  searchTerm: string;
  setSearchTerm(state: string): void;
}

interface SearchControl {
  control: ControlObject;
}

/**
 * @name SearchBar
 * @returns
 */
const SearchBar = ({ control }: SearchControl) => {
  const { searchTerm, setSearchTerm } = control;
  const { fetchQuantityOfInventory, fetchInventory } = useInventory();

  const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchTerm(value);

    await new Promise((resolve) => setTimeout(resolve, 500));

    if (value === '') {
      // Assuming fetchQuantityOfInventory is correctly typed and handles empty search term
      fetchQuantityOfInventory('', 50);
    } else {
      // Assuming fetchInventory is correctly typed
      fetchInventory(value, 50);
    }
  };
  return (
    <>
      <div className="flex m-5 pt-4 ">
        <input
          onChange={handleChange} // Pass handleChange directly, it handles the event typing
          value={searchTerm}
          placeholder="Search..."
          className="flex border p-4 w-5/6 mx-auto"
        />
      </div>
    </>
  );
};

export default SearchBar;
