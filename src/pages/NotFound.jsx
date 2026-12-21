import React from 'react'

const NotFound = () => {
    const handelBackHome = () => {
        window.location.href = '/dashboard';
    }
    return (
        <div className="flex">
            <main className="flex-1 min-h-screen bg-linear-to-br from-indigo-50 to-indigo-100 relative overflow-hidden">

                {/* Content container */}
                <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-8">
                    <div className="text-center max-w-2xl mx-auto">
                        {/* Animated 404 text */}
                        <h1 className="text-9xl font-bold mb-6 bg-clip-text text-transparent bg-linear-to-r from-indigo-500 to-indigo-800 animate-pulse">
                            404
                        </h1>

                        {/* Animated "Page Not Found" text */}
                        <h2 className="text-5xl font-bold mb-8 text-indigo-900 animate-bounce">
                            Page Not Found
                        </h2>

                        {/* Animated description */}
                        <p className="text-xl text-indigo-700 mb-10 animate-fadeIn">
                            Oops! The page you're looking for doesn't exist or has been moved.
                        </p>

                        {/* Animated button */}
                        <button onClick={handelBackHome} className="px-8 py-4 bg-linear-to-r from-indigo-500 to-indigo-700 text-white font-semibold rounded-full shadow-lg transform transition duration-500 hover:scale-105 hover:shadow-xl animate-fadeInUp">
                            Go Back Home
                        </button>
                    </div>

                </div>

            </main>
        </div>
    )
}

export default NotFound