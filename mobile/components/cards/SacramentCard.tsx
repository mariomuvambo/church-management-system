import { router } from "expo-router";

import Card from "./Card";

import InfoRow from "../common/InfoRow";
import CardTitle from "../common/CardTitle";


type Props = {
    sacrament:any;
};


export default function SacramentCard({
    sacrament,
}:Props){

    return (

        <Card

            onPress={()=>


                router.push(
                    `/sacraments/${sacrament.id}`
                )


            }

        >


            <CardTitle>

{sacrament.member_name}

</CardTitle>


            <InfoRow

                icon="ribbon"

                text={
                    sacrament.sacrament_type
                }

            />


            <InfoRow

                icon="calendar"

                text={
                    sacrament.date
                }

            />


        </Card>


    );

}