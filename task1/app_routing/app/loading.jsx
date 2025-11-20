export default function Loading() {
    const SkeletonCard = () => {
      return (
        <div className="border-2 border-black p-4 animate-pulse">
          <div className="bg-gray-300 w-[200px] h-[200px] mb-4"></div>
          <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-gray-300 rounded w-1/4 mb-2"></div>
          <div className="h-8 bg-gray-300 rounded w-12"></div>
        </div>
      );
    };
  
    return (
      <div className="grid grid-cols-4 gap-4">
        {Array(8).fill(0).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    );
  }
  