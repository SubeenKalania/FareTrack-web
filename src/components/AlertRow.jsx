function AlertRow({ message, timeAgo, priceDrop, onDismiss, isLeaving }) {
    return (
       <div className={"flex items-stretch bg-surfaceColor border border-gray-800 rounded-2xl overflow-hidden mb-3 transition-all duration-300 " + (isLeaving ? "opacity-0 translate-x-10 max-h-0 mb-0" : "max-h-24")}>
            <div className="w-1 bg-amber-400 shrink-0"></div>
            <div className="flex flex-1 items-center gap-4 py-3.5 pl-4 pr-2 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-teal-400/10 text-teal-400 flex items-center justify-center shrink-0">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 5v14M5 12l7 7 7-7" />
                    </svg>
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-gray-200 font-medium font-inter truncate">{message}</p>
                    <p className="text-gray-500 text-sm font-inter">{timeAgo}</p>
                </div>
                <span className="px-3 py-1.5 rounded-full bg-teal-400/10 text-teal-300 text-sm font-semibold font-inter whitespace-nowrap shrink-0">
                    -${priceDrop}
                </span>
                <button
                    type="button"
                    aria-label="Dismiss alert"
                    onClick={onDismiss}
                    className="w-11 h-11 flex items-center justify-center rounded-xl text-gray-500 hover:bg-gray-800 hover:text-gray-200 cursor-pointer shrink-0"
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
}

export default AlertRow;