import {
    useEffect,
    useState
} from "react";


import {
    FlatList
} from "react-native";


import PageContainer from "../../components/layout/PageContainer";

import AppHeader from "../../components/layout/AppHeader";

import SectionTitle from "../../components/layout/SectionTitle";


import DashboardGrid from "@/components/common/DashboardGrid";


import DashboardCard from "../../components/cards/DashboardCard";


import SacramentCard from "../../components/cards/SacramentCard";


import LoadingScreen from "../../components/layout/LoadingScreen";

import EmptyState from "../../components/layout/EmptyState";


import {
    getSacraments
} from "../../services/sacraments";


import {
    getSacramentDashboard
} from "../../services/sacramentDashboard";



export default function SacramentsScreen(){


const [sacraments,setSacraments]=useState<any[]>([]);


const [stats,setStats]=useState<any>(null);


const [loading,setLoading]=useState(true);



useEffect(()=>{

    loadData();

},[]);



const loadData=async()=>{


try{


const dashboard =
await getSacramentDashboard();


const data =
await getSacraments();



setStats(dashboard);


setSacraments(data);



}catch(error){


console.log(error);


}

finally{


setLoading(false);


}


};




if(loading){

return <LoadingScreen/>;

}



return (

<PageContainer>


<AppHeader

title="Sacramentos"

subtitle="Registos Sacramentais"

icon="ribbon"

/>



{stats && (


<>


<SectionTitle

title="Dashboard"

/>



<DashboardGrid>


<DashboardCard

title="Total"

value={stats.total}

icon="albums"

/>



<DashboardCard

title="Batismos"

value={stats.baptisms}

icon="water"

/>



<DashboardCard

title="Comunhões"

value={stats.communions}

icon="heart"

/>



<DashboardCard

title="Casamentos"

value={stats.marriages}

icon="people"

/>



</DashboardGrid>


</>


)}





<FlatList


data={sacraments}


keyExtractor={(item)=>

item.id.toString()

}



renderItem={({item})=>(


<SacramentCard

sacrament={item}

/>


)}



ListEmptyComponent={


<EmptyState

title="Nenhum sacramento encontrado"

subtitle="Ainda não existem registos."

/>


}



showsVerticalScrollIndicator={false}


/>



</PageContainer>


);


}