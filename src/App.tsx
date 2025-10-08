function App() {
  return (
    <div className="bg-green-500 text-white p-8 text-center min-h-screen">
      <h1 className="text-4xl font-bold mb-4">Tailwind CSS Çalışıyor! 🎉</h1>
      <p className="text-xl">React + TypeScript + Vite + Tailwind</p>
      <div className="mt-8">
        <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mr-4">
          Buton 1
        </button>
        <button className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded">
          Buton 2
        </button>
      </div>
    </div>
  )
}

export default App