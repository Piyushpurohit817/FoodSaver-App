const getprofile = function async(req, res) {
  try {
    const user = req.user;
    const stats = {
      savedFoodItems: 1500,
      totalOrders: 30,
      activeDeliveries: 12,
    };
    const recentOrders = [
      { itemname: "Dal Makhni", date: "2025-07-25" },
      { itemname: "Paneer Butter Masala Feast", date: "2025-08-12" },
    ];
    res.status(200).json({
      user,
      stats,
      recentOrders,
    });
  } catch (error) {
    console.error("Error fetching profile: ", error);
    res.status(500).json({ message: "Server error while fetching profile" });
  }
};

module.exports = getprofile;
