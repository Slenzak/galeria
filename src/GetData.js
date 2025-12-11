import { useEffect } from 'react';

export function GetData(setData) {
  useEffect(() => {
    fetch('/dane.txt')
      .then((response) => response.text())
      .then((text) => {
        const parsedData = text
          .split('\n')
          .filter(line => line.trim()) // Remove empty lines
          .map((line) => {
            const [id, alt, imgSrc, categoryId, downloads] = line.split('|');
            return {
              id: parseInt(id),
              alt,
              imgSrc,
              categoryId: parseInt(categoryId),
              downloads: parseInt(downloads)
            };
          });

        
        const downloadCounts = JSON.parse(localStorage.getItem('downloadCounts') || '{}');
        
      
        parsedData.forEach(item => {
          if (downloadCounts[item.id] !== undefined) {
            item.downloads = downloadCounts[item.id];
          }
        });

        const newImages = JSON.parse(localStorage.getItem('newImages') || '[]');
        
        const fileDataMap = new Map(parsedData.map(item => [item.id, item]));
        newImages.forEach(newItem => {
          if (downloadCounts[newItem.id] !== undefined) {
            newItem.downloads = downloadCounts[newItem.id];
          }
          fileDataMap.set(newItem.id, newItem);
        });
        
        const mergedData = Array.from(fileDataMap.values());
        setData(mergedData);
      })
      .catch((error) => console.error('Error loading data:', error));
  }, []);
}
