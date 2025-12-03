import React, { useEffect, useState } from "react";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { v4 as uuid } from "uuid";

const sample = () => {
  return [
    {
      id: "day-1",
      date: "04/12/2025",
      items: [
        { id: uuid(), title: "MATEMÁTICA - SOLDADO PMBA", desc:"Matemática Básica I", type:"EXERCÍCIO", color:"yellow", time:120, done:false },
        { id: uuid(), title: "DIREITO CONSTITUCIONAL - SOLDADO PMBA", desc:"Dos direitos e deveres", type:"ESTUDO", color:"cyan", time:60, done:false },
      ]
    },
    {
      id: "day-2",
      date: "05/12/2025",
      items: [
        { id: uuid(), title: "MATEMÁTICA - SOLDADO PMBA", desc:"Matemática Básica I", type:"RESUMO/MAPA MENTAL", color:"green", time:30, done:false },
        { id: uuid(), title: "Português - SOLDADO PMBA", desc:"Ortografia oficial", type:"EXERCÍCIO", color:"yellow", time:30, done:false },
      ]
    },
    {
      id: "day-3",
      date: "06/12/2025",
      items: [
        { id: uuid(), title: "DIREITO CONSTITUCIONAL - SOLDADO PMBA", desc:"Princípios fundamentais", type:"RESUMO/MAPA MENTAL", color:"green", time:60, done:false },
      ]
    }
  ];
};

const colorClasses = {
  yellow: "bg-yellow-400 text-black",
  green: "bg-emerald-400 text-black",
  cyan: "bg-cyan-400 text-black"
};

function TaskCard({ task, index, onToggleDone, onEdit, onDelete }) {
  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-neutral-800 rounded-xl p-4 shadow-md border border-neutral-700 ${snapshot.isDragging ? "ring-2 ring-green-400" : ""}`}
        >
          <div className="flex justify-between items-start gap-2">
            <div>
              <h3 className={`font-bold text-sm ${task.done ? "line-through text-neutral-400" : ""}`}>{task.title}</h3>
              <p className="text-neutral-400 text-xs mt-1">{task.desc}</p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <button
                onClick={() => onToggleDone(task.id)}
                className={`px-2 py-1 rounded-full text-xs font-semibold ${task.done ? "bg-neutral-600 text-white" : (colorClasses[task.color]||"bg-yellow-400 text-black")}`}
                title="Marcar como concluído"
              >
                {task.done ? "CONCLUÍDO" : task.type}
              </button>

              <div className="text-xs text-neutral-400">{task.time} mins</div>
            </div>
          </div>

          <div className="flex gap-2 justify-end mt-3">
            <button onClick={() => onEdit(task.id)} className="text-xs px-2 py-1 bg-neutral-700 rounded">Editar</button>
            <button onClick={() => onDelete(task.id)} className="text-xs px-2 py-1 bg-red-600 rounded">Excluir</button>
          </div>
        </div>
      )}
    </Draggable>
  );
}

export default function App() {
  const [days, setDays] = useState(() => {
    const raw = localStorage.getItem("cronograma_v1");
    return raw ? JSON.parse(raw) : sample();
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [formDayId, setFormDayId] = useState(null);
  const [form, setForm] = useState({ title:"", desc:"", type:"ESTUDO", color:"cyan", time:60, id:null });

  useEffect(() => {
    localStorage.setItem("cronograma_v1", JSON.stringify(days));
  }, [days]);

  function onDragEnd(result) {
    const { destination, source } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    setDays(prev => {
      const newDays = JSON.parse(JSON.stringify(prev));
      const fromCol = newDays.find(d => d.id === source.droppableId);
      const toCol = newDays.find(d => d.id === destination.droppableId);
      const [moved] = fromCol.items.splice(source.index, 1);
      toCol.items.splice(destination.index, 0, moved);
      return newDays;
    });
  }

  function toggleDone(taskId) {
    setDays(prev => prev.map(day => ({
      ...day,
      items: day.items.map(t => t.id === taskId ? { ...t, done: !t.done } : t)
    })));
  }

  function deleteTask(taskId) {
    setDays(prev => prev.map(day => ({ ...day, items: day.items.filter(t => t.id !== taskId) })));
  }

  function openCreate(dayId) {
    setForm({ title:"", desc:"", type:"ESTUDO", color:"cyan", time:60, id:null });
    setFormDayId(dayId);
    setModalOpen(true);
  }

  function openEdit(dayId, taskId) {
    const day = days.find(d => d.id === dayId);
    const task = day.items.find(t => t.id === taskId);
    setForm({ ...task });
    setFormDayId(dayId);
    setModalOpen(true);
  }

  function saveForm(e) {
    e.preventDefault();
    if (!form.title) return alert("Preencha o título");

    setDays(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      const day = copy.find(d => d.id === formDayId);
      if (form.id) {
        day.items = day.items.map(t => t.id === form.id ? { ...form } : t);
      } else {
        day.items.unshift({ ...form, id: uuid(), done:false });
      }
      return copy;
    });

    setModalOpen(false);
  }

  function handleFormChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: name === "time" ? Number(value) : value }));
  }

  return (
    <div className="min-h-screen p-6">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Cronograma Interativo</h1>
        <div className="text-sm text-neutral-400">Salvo localmente no seu navegador</div>
      </header>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-6 overflow-auto pb-6">
          {days.map(day => (
            <div className="min-w-[320px]" key={day.id}>
              <div className="text-center text-lg font-semibold mb-3 border-b border-green-400 pb-2">
                {day.date}
              </div>

              <div className="flex flex-col gap-4">
                <Droppable droppableId={day.id}>
                  {(provided) => (
                    <div ref={provided.innerRef} {...provided.droppableProps} className="min-h-[50px]">
                      {day.items.map((task, idx) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          index={idx}
                          onToggleDone={toggleDone}
                          onEdit={() => openEdit(day.id, task.id)}
                          onDelete={(id) => deleteTask(id)}
                        />
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>

                <button onClick={() => openCreate(day.id)} className="w-full py-2 rounded bg-green-600 text-sm font-semibold">
                  + Adicionar atividade
                </button>
              </div>
            </div>
          ))}
        </div>
      </DragDropContext>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={saveForm} className="w-full max-w-md bg-neutral-800 rounded-lg p-6">
            <h2 className="text-lg font-bold mb-4">{form.id ? "Editar atividade" : "Nova atividade"}</h2>

            <label className="block mb-2 text-xs">Título</label>
            <input name="title" value={form.title} onChange={handleFormChange} className="w-full mb-3 p-2 rounded bg-neutral-700 text-white" />

            <label className="block mb-2 text-xs">Descrição</label>
            <input name="desc" value={form.desc} onChange={handleFormChange} className="w-full mb-3 p-2 rounded bg-neutral-700 text-white" />

            <div className="flex gap-2 mb-3">
              <div className="flex-1">
                <label className="block mb-1 text-xs">Tipo</label>
                <select name="type" value={form.type} onChange={handleFormChange} className="w-full p-2 rounded bg-neutral-700">
                  <option>ESTUDO</option>
                  <option>EXERCÍCIO</option>
                  <option>RESUMO/MAPA MENTAL</option>
                </select>
              </div>

              <div className="w-28">
                <label className="block mb-1 text-xs">Cor</label>
                <select name="color" value={form.color} onChange={handleFormChange} className="w-full p-2 rounded bg-neutral-700">
                  <option value="cyan">Cian</option>
                  <option value="green">Verde</option>
                  <option value="yellow">Amarelo</option>
                </select>
              </div>
            </div>

            <label className="block mb-2 text-xs">Duração (mins)</label>
            <input name="time" type="number" value={form.time} onChange={handleFormChange} className="w-32 mb-4 p-2 rounded bg-neutral-700" />

            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setModalOpen(false)} className="px-3 py-1 rounded bg-neutral-600">Cancelar</button>
              <button type="submit" className="px-4 py-1 rounded bg-green-600">Salvar</button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
