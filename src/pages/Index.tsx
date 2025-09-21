import { motion } from "framer-motion";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cloud, Droplet, Leaf, Map, Settings2, Shield, Thermometer, Gauge } from "lucide-react";
import { Link } from "react-router-dom";

const Index = () => {
  const features = [
    {
      icon: <Map className="h-8 w-8 text-[#4c871e]" />,
      title: "Maps",
      description: "Interactive maps and location-based farming insights",
      href: "/maps"
    },
    {
      icon: <Cloud className="h-8 w-8 text-[#4c871e]" />,
      title: "Weather",
      description: "Real-time weather data and forecasts for your farm",
      href: "/weather"
    },
    {
      icon: <Leaf className="h-8 w-8 text-[#4c871e]" />,
      title: "Information",
      description: "Comprehensive farming guides and best practices",
      href: "/information"
    },
    {
      icon: <Settings2 className="h-8 w-8 text-[#4c871e]" />,
      title: "Products",
      description: "Agricultural products and equipment catalog",
      href: "/products"
    }
  ];

  const stats = [
    {
      icon: <Thermometer className="h-6 w-6 text-[#4c871e]" />,
      label: "Temperature",
      value: "25°C",
      description: "Current temperature"
    },
    {
      icon: <Droplet className="h-6 w-6 text-[#4c871e]" />,
      label: "Humidity",
      value: "65%",
      description: "Current humidity"
    },
    {
      icon: <Cloud className="h-6 w-6 text-[#4c871e]" />,
      label: "Weather",
      value: "Sunny",
      description: "Current conditions"
    },
    {
      icon: <Gauge className="h-6 w-6 text-[#4c871e]" />,
      label: "Soil Health",
      value: "Good",
      description: "Overall status"
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-4 md:p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-7xl mx-auto"
          >
            {/* Hero Section */}
            <div className="text-center mb-12">
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4"
              >
                Welcome to{" "}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#4c871e] to-emerald-600">
                  FarmGaze
                </span>
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto"
              >
                Your comprehensive agricultural platform for modern farming. 
                Get real-time insights, weather data, and expert guidance to optimize your farming operations.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-4 justify-center"
              >
                <Button asChild size="lg" className="bg-gradient-to-r from-[#4c871e] to-[#3a6a16] hover:from-[#3a6a16] hover:to-[#2d5212]">
                  <Link to="/maps">Explore Maps</Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/weather">Check Weather</Link>
                </Button>
              </motion.div>
            </div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
            >
              {stats.map((stat, index) => (
                <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex justify-center mb-2">
                      {stat.icon}
                    </div>
                    <h3 className="font-semibold text-lg text-gray-900 dark:text-white">
                      {stat.value}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                      {stat.label}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">
                      {stat.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </motion.div>

            {/* Features Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
            >
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Card className="h-full hover:shadow-lg transition-all duration-300 group cursor-pointer">
                    <Link to={feature.href} className="block h-full">
                      <CardHeader className="text-center pb-2">
                        <div className="flex justify-center mb-4 group-hover:scale-110 transition-transform">
                          {feature.icon}
                        </div>
                        <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">
                          {feature.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="text-center pt-0">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {feature.description}
                        </p>
                      </CardContent>
                    </Link>
                  </Card>
                </motion.div>
              ))}
            </motion.div>

            {/* Additional Info Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="bg-gradient-to-r from-[#4c871e]/10 to-emerald-100/50 dark:from-[#4c871e]/20 dark:to-emerald-900/20 rounded-lg p-8 text-center"
            >
              <div className="flex justify-center mb-4">
                <Shield className="h-12 w-12 text-[#4c871e]" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Smart Farming Solutions
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
                FarmGaze provides modern farmers with the tools and insights needed to make informed decisions, 
                increase productivity, and promote sustainable agriculture practices.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild variant="outline">
                  <Link to="/about">Learn More</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/contact">Contact Us</Link>
                </Button>
              </div>
            </motion.div>
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default Index;