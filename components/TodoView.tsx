
import React, { useState } from 'react';
import { Todo } from '../types';
import { TrashIcon, PlusIcon } from './icons';

interface TodoViewProps {
    todos: Todo[];
    onAdd: (text: string) => void;
    onToggle: (id: string) => void;
    onDelete: (id: string) => void;
}

const TodoView: React.FC<TodoViewProps> = ({ todos, onAdd, onToggle, onDelete }) => {
    const [newTodo, setNewTodo] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newTodo.trim()) {
            onAdd(newTodo.trim());
            setNewTodo('');
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
            <h3 className="text-3xl font-serif font-extrabold mb-6 text-gray-800 dark:text-white">General To-Do List</h3>
            <form onSubmit={handleSubmit} className="flex mb-6">
                <input
                    type="text"
                    value={newTodo}
                    onChange={e => setNewTodo(e.target.value)}
                    placeholder="Add a new to-do..."
                    className="flex-grow p-3 border border-gray-300 dark:border-gray-600 rounded-l-lg focus:ring-black focus:border-black bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                <button
                    type="submit"
                    className="bg-black text-white p-3 rounded-r-lg hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
                >
                    <PlusIcon className="w-6 h-6" />
                </button>
            </form>
            <div className="space-y-4">
                {todos.map(todo => (
                    <div
                        key={todo.id}
                        className={`flex items-center justify-between p-4 rounded-lg transition-colors duration-300 ${
                            todo.completed
                                ? 'bg-green-50 dark:bg-green-900/20'
                                : 'bg-gray-100 dark:bg-gray-900'
                        }`}
                    >
                        <label className="flex items-center cursor-pointer flex-grow mr-4">
                            <input
                                type="checkbox"
                                checked={todo.completed}
                                onChange={() => onToggle(todo.id)}
                                className="h-5 w-5 rounded border-gray-300 text-black focus:ring-black"
                            />
                            <span className={`ml-4 text-lg ${
                                todo.completed
                                    ? 'line-through text-gray-500 dark:text-gray-400'
                                    : 'text-gray-800 dark:text-gray-200'
                            }`}>
                                {todo.text}
                            </span>
                        </label>
                        <button
                            onClick={() => onDelete(todo.id)}
                            className="text-gray-400 hover:text-red-500 p-2 rounded-full hover:bg-red-100 dark:hover:bg-red-900 flex-shrink-0"
                            aria-label={`Delete todo: ${todo.text}`}
                        >
                            <TrashIcon className="w-5 h-5" />
                        </button>
                    </div>
                ))}
                 {todos.length === 0 && (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-4">Your to-do list is empty.</p>
                )}
            </div>
        </div>
    );
};

export default TodoView;
