import React,{ useEffect, useRef, useState } from 'react';
import styles from '@/styles/ui/table/selectableTable.module.css';

interface SelectableTableProps<T> {
    headers: string[];
    data: T[];
    renderRow: (item: T) => React.ReactNode;
    getId: (item: T) => string;
    getKey: (item: T) => string;
    selectable: boolean;
    selected: Set<string>;
    onToggle: (id: string) => void;
    onDragSelect: (id: string) => void;
}

export function SelectableTable<T>({
    headers,
    data,
    renderRow,
    getId,
    getKey,
    selectable,
    selected,
    onToggle,
    onDragSelect,
}: SelectableTableProps<T>) {

    const draggingRef = useRef(false);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        function stopDragging() {
            draggingRef.current = false;
            setIsDragging(false);
        }
        window.addEventListener('mouseup', stopDragging);
        window.addEventListener('blur', stopDragging);
        return () => {
            window.removeEventListener('mouseup', stopDragging);
            window.removeEventListener('blur', stopDragging);
        };
    }, []);

    const handleMouseDown = (id: string) => {
        draggingRef.current = true;
        setIsDragging(true);
        onToggle(id);
    };

    const handleMouseEnter = (id: string) => {
        if (draggingRef.current) {
            onDragSelect(id);
        }
    };

    return (
        <div
            className={`${styles.tableContainer} ${
                selectable ? styles.selectableContainer : ''
            }`}
        >
            <table className={styles.customTable}>
                <thead>
                <tr>
                    {selectable ? (
                        <th className={styles.checkboxHeader}>
                            <span className={styles.checkHint}>
                                {isDragging ? 'تحديد تلقائي...' : ''}
                            </span>
                        </th>
                    ) : null}
                    {headers.map((header, index) => (
                        <th key={index}>{header}</th>
                    ))}
                </tr>
                </thead>
                <tbody>
                {data.map((item) => {
                    const id = getId(item);
                    const isSelected = selected.has(id);
                    return (
                        <tr
                            key={getKey(item)}
                            className={isSelected ? styles.selectedRow : undefined}
                        >
                            {selectable ? (
                                <td className={styles.checkboxCell}>
                                    <input
                                        type="checkbox"
                                        className={styles.checkboxInput}
                                        checked={isSelected}
                                        readOnly
                                        onMouseDown={(e) => {
                                            e.preventDefault();
                                            handleMouseDown(id);
                                        }}
                                        onMouseEnter={() => handleMouseEnter(id)}
                                    />
                                </td>
                            ) : null}
                            {renderRow(item)}
                        </tr>
                    );
                })}
                </tbody>
            </table>
        </div>
    );
}