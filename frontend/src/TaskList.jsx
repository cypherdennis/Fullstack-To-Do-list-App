import { useState } from 'react'

function TaskList({ tasks, toggleTask, deleteTask, editTask }) {
    const [editingTaskId, setEditingTaskId] = useState(null)
    const [editedTitle, setEditedTitle] = useState('')

    return(
        <section>
            <h2>My Tasks</h2>
            {tasks.length === 0 ? (
                    <p className="empty-state">
                        No tasks yet. Add your first task above!
                    </p>
                ) : (

            <ul>
                    
                        {tasks.map((task) => (
                    <li key={task.id}>
                        <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={() => toggleTask(task.id)}/>
                           {editingTaskId === task.id ? (
                            <>
                                <input
                                    type="text"
                                    value={editedTitle}
                                    onChange={(event) => setEditedTitle(event.target.value)}
                                 />

                                 <button
                                    classname="save-button"
                                    type="button"
                                    onClick={() => {
                                        if(!editedTitle.trim()) return

                                        editTask(task.id, editedTitle.trim())
                                        setEditingTaskId(null)
                                        setEditedTitle('')
                                    }}>
                                        Save
                                    </button>
                            </>
                           ) : (
                            <>
                                <span className={task.completed ? 'completed' : ''}>
                                    {task.title}
                                </span>

                                <button
                                    className="edit-button"
                                    type="button"
                                    onClick={() => {
                                        setEditingTaskId(task.id)
                                        setEditedTitle(task.title)
                                    }}>
                                        Edit
                                    </button>
                            </>
                           )}
                            <button className="delete-button" onClick={() => deleteTask(task.id)}>Delete</button>
                    </li>
                ))}
            </ul>
                )}
        </section>
    )
}

export default TaskList