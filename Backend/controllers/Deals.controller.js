const getDeals = async (req, res) => {
  const deals = [
    {
      _id: 1,
      name: "Dal Chawal Delight",
      description: "Homely dal tadka with jeera rice, 50% off!",
      price: 70,
      image:
        "https://www.scrumptiously.com/wp-content/uploads/2024/05/DalChawal.webp",
    },
    {
      _id: 2,
      name: "Roti Sabzi Combo",
      description: "Soft rotis with mixed veg sabzi, grab it quick!",
      price: 60,
      image:
        "https://www.elegantbazaar.in/v2/admin/eupload/productimage_24012024072003.png",
    },
    {
      _id: 3,
      name: "Paneer Butter Masala Feast",
      description: "Creamy paneer butter masala with naan, limited stock!",
      price: 120,
      image:
        "https://cdn.zeptonow.com/production///tr:w-600,ar-100-100,pr-true,f-auto,q-80/web/recipes/paneer-butter-masala.png",
    },
  ];
  res.status(200).json(deals);
};

module.exports = { getDeals };
