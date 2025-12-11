import './App.css';
import 'bootstrap/dist/css/bootstrap.css';
import Card from './Card.jsx';
import { useState } from 'react';
import { GetData } from './GetData.js';
function App() {
  const [data, setData] = useState([]);
  const [categories, setCategories] = useState({
    flowers: true,
    animals: true,
    cars: true
  });
  const [sortOrder, setSortOrder] = useState('none'); // 'none', 'asc', 'desc'
  const [showAddForm, setShowAddForm] = useState(false);
  const [newImage, setNewImage] = useState({
    alt: '',
    imgSrc: '',
    categoryId: 1,
    file: null
  });

  GetData(setData);

  const handleCategoryChange = (category) => {
    setCategories({
      ...categories,
      [category]: !categories[category]
    });
  };
  
  const handleDownload = (id) => {
    const updatedData = data.map((item) =>
      item.id === id ? {...item, downloads: item.downloads + 1} : item
    );
    setData(updatedData);
    
    const downloadCounts = JSON.parse(localStorage.getItem('downloadCounts') || '{}');
    const item = data.find(item => item.id === id);
    if (item) {
      downloadCounts[id] = item.downloads + 1;
      localStorage.setItem('downloadCounts', JSON.stringify(downloadCounts));
    }
    const newImages = JSON.parse(localStorage.getItem('newImages') || '[]');
    const itemIndex = newImages.findIndex(img => img.id === id);
    if (itemIndex !== -1) {
      newImages[itemIndex] = {...newImages[itemIndex], downloads: newImages[itemIndex].downloads + 1};
      localStorage.setItem('newImages', JSON.stringify(newImages));
    }
  };

  const handleAddImage = (e) => {
    e.preventDefault();
    if (!newImage.alt || (!newImage.imgSrc && !newImage.file)) {
      alert('Proszę wypełnić wszystkie wymagane pola');
      return;
    }
    const maxId = Math.max(...data.map(item => item.id), 0);
    const newId = maxId + 1;

    let imageSrc = newImage.imgSrc;
    if (newImage.file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        imageSrc = event.target.result;
        saveNewImage(newId, imageSrc);
      };
      reader.readAsDataURL(newImage.file);
    } else {
      saveNewImage(newId, imageSrc);
    }
  };

  const saveNewImage = (newId, imageSrc) => {
    const newItem = {
      id: newId,
      alt: newImage.alt,
      imgSrc: imageSrc,
      categoryId: parseInt(newImage.categoryId),
      downloads: 0
    };
    setData([...data, newItem]);

    const newImages = JSON.parse(localStorage.getItem('newImages') || '[]');
    newImages.push(newItem);
    localStorage.setItem('newImages', JSON.stringify(newImages));

    setNewImage({
      alt: '',
      imgSrc: '',
      categoryId: 1,
      file: null
    });
    setShowAddForm(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewImage({...newImage, file, imgSrc: ''});
    }
  };

  const filteredData = data.filter((item) => {
    if (categories.flowers && item.categoryId === 1) return true;
    if (categories.animals && item.categoryId === 2) return true;
    if (categories.cars && item.categoryId === 3) return true;
    return false;
  });

  const sortedData = [...filteredData].sort((a, b) => {
    if (sortOrder === 'asc') {
      return a.downloads - b.downloads;
    } else if (sortOrder === 'desc') {
      return b.downloads - a.downloads;
    }
    return 0;
  });

return (
    <>
      <div className="container mt-4">
        <h1>Kategorie zdjec</h1>
        <div className="d-flex align-items-center gap-3 mb-3">
          <div className="d-flex align-items-center gap-1">
            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                id="flowers"
                checked={categories.flowers}
                onChange={() => handleCategoryChange('flowers')}
              />
              <label className="form-check-label" htmlFor="flowers">
                Kwiaty
              </label>
            </div>

            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                id="animals"
                checked={categories.animals}
                onChange={() => handleCategoryChange('animals')}
                
              />
              <label className="form-check-label" htmlFor="animals">
                Zwierzeta
              </label>
            </div>

            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                id="cars"
                checked={categories.cars}
                onChange={() => handleCategoryChange('cars')}

              />
              <label className="form-check-label" htmlFor="cars">
                Auta
              </label>
            </div>
          </div>

          <div className="ms-auto d-flex align-items-center gap-2">
            <label htmlFor="sortSelect" className="form-label mb-0">Sortuj według pobrań:</label>
            <select 
              className="form-select form-select-sm" 
              id="sortSelect"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              style={{width: 'auto'}}
            >
              <option value="none">Brak sortowania</option>
              <option value="desc">Najwięcej pobrań</option>
              <option value="asc">Najmniej pobrań</option>
            </select>

            <button 
              type="button" 
              className="btn btn-primary"
              onClick={() => setShowAddForm(true)}
            >
              Dodaj zdjęcie
            </button>
          </div>
        </div>

        {showAddForm && (
          <div 
            className="modal show d-block" 
            tabIndex="-1" 
            style={{backgroundColor: 'rgba(0,0,0,0.5)'}}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowAddForm(false);
              }
            }}
          >
            <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Dodaj nowe zdjęcie</h5>
                  <button 
                    type="button" 
                    className="btn-close" 
                    onClick={() => setShowAddForm(false)}
                  ></button>
                </div>
                <div className="modal-body">
                  <form onSubmit={handleAddImage}>
                    <div className="mb-3">
                      <label htmlFor="imageAlt" className="form-label">Tytuł zdjęcia:</label>
                      <input
                        type="text"
                        className="form-control"
                        id="imageAlt"
                        value={newImage.alt}
                        onChange={(e) => setNewImage({...newImage, alt: e.target.value})}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="imageCategory" className="form-label">Kategoria:</label>
                      <select
                        className="form-select"
                        id="imageCategory"
                        value={newImage.categoryId}
                        onChange={(e) => setNewImage({...newImage, categoryId: parseInt(e.target.value)})}
                      >
                        <option value={1}>Kwiaty</option>
                        <option value={2}>Zwierzeta</option>
                        <option value={3}>Auta</option>
                      </select>
                    </div>

                    <div className="mb-3">
                      <label htmlFor="imageFile" className="form-label">Wybierz plik zdjęcia:</label>
                      <input
                        type="file"
                        className="form-control"
                        id="imageFile"
                        accept="image/*"
                        onChange={handleFileChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="imageUrl" className="form-label">LUB wklej URL zdjęcia:</label>
                      <input
                        type="url"
                        className="form-control"
                        id="imageUrl"
                        value={newImage.imgSrc}
                        onChange={(e) => setNewImage({...newImage, imgSrc: e.target.value, file: null})}
                        placeholder="https://example.com/image.jpg"
                      />
                    </div>

                    <div className="modal-footer">
                      <button 
                        type="button" 
                        className="btn btn-secondary"
                        onClick={() => setShowAddForm(false)}
                      >
                        Anuluj
                      </button>
                      <button type="submit" className="btn btn-primary">
                        Dodaj zdjęcie
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="d-flex flex-wrap gap-3 mt-4">
          {sortedData.map((item) => (
            <Card
              key={item.id}
              id={item.id}
              alt={item.alt}
              imgSrc={item.imgSrc}
              categoryId={item.categoryId}
              downloads={item.downloads}
              onDownload={handleDownload}
            />
          ))}
        </div>
      </div>
    </>
  );
}

export default App;

