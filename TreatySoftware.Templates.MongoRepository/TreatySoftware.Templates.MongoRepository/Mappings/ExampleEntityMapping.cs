using MongoDB.Bson;
using MongoDB.Bson.Serialization;
using MongoDB.Bson.Serialization.Serializers;
using TreatySoftware.Templates.MongoRepository.Entities;

namespace TreatySoftware.Templates.MongoRepository.Mappings;

public class ExampleEntityMapping : IMongoClassMap
{
    public Type EntityType => typeof(ExampleEntity);

    public void Register()
    {
        BsonClassMap.RegisterClassMap<ExampleEntity>(map =>
        {
            map.AutoMap();
            map.SetIgnoreExtraElements(true);

            map.MapIdMember(e => e.Id)
               .SetSerializer(new StringSerializer(BsonType.ObjectId))
               .SetIgnoreIfDefault(true);

            map.MapMember(e => e.Name).SetElementName("name");
            map.MapMember(e => e.CreatedAt).SetElementName("createdAt");
            map.MapMember(e => e.IsActive).SetElementName("isActive");
        });
    }
}
